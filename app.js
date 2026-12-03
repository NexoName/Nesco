
(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const KEY = 'nesco-data-v1';

  // LOAD SAVED DATA
  let data = {
    tasks: [],
    notes: [],
    theme: 'dark',
    xp: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    data = { ...data, ...saved };
  } catch (error) {
    console.error('Could not load saved data:', error);
  }

  if (!Array.isArray(data.tasks)) data.tasks = [];
  if (!Array.isArray(data.notes)) data.notes = [];
  data.xp = Math.max(0, Number(data.xp) || 0);

  let filter = 'all';
  let timerTotal = 1500;
  let timerLeft = 1500;
  let timerId = null;
  let toastTimeout = null;

  // SAVE DATA
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Save failed:', error);
      toast('Storage full. Export your data.');
    }
  }

  // TOAST
  function toast(message) {
    const el = $('#toast');
    if (!el) return;

    el.textContent = message;
    el.classList.add('show');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.classList.remove('show');
    }, 2100);
  }

  // SAFE HTML TEXT
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  // NAVIGATION
  function go(page) {
    $$('.page').forEach(element => {
      element.classList.toggle(
        'active',
        element.id === page + 'Page'
      );
    });

    $$('.nav-item').forEach(button => {
      button.classList.toggle(
        'active',
        button.dataset.page === page
      );
    });

    window.scrollTo(0, 0);

    if (page === 'tasks') renderTasks();
    if (page === 'notes') renderNotes();
  }

  // XP SYSTEM
  function renderXP() {
    const xp = Number(data.xp) || 0;
    const level = Math.floor(xp / 100) + 1;
    const progress = xp % 100;

    $('#xpTotal').textContent = xp + ' XP';
    $('#xpLevel').textContent = 'Level ' + level;
    $('#xpProgress').textContent = progress + ' / 100 XP';
    $('#xpBar').style.width = progress + '%';
  }

  // TASK HTML
  function taskHTML(task) {
    return `
      <div class="task-row ${task.done ? 'done' : ''}">
        <button
          class="task-check"
          data-toggle="${escapeHTML(task.id)}"
          aria-label="Toggle task">
        </button>

        <span class="task-name">
          ${escapeHTML(task.text)}
        </span>

        <button
          class="delete-btn"
          data-delete-task="${escapeHTML(task.id)}"
          aria-label="Delete task">×</button>
      </div>
    `;
  }

  // HOME TASKS
  function renderHomeTasks() {
    const list = data.tasks
      .filter(task => !task.done)
      .slice(0, 3);

    $('#homeTasks').innerHTML = list.length
      ? list.map(taskHTML).join('')
      : '<div class="empty">Nothing on your list. Add a task and start small.</div>';
  }

  // ALL TASKS
  function renderTasks() {
    const list = data.tasks.filter(task => {
      if (filter === 'done') return task.done;
      if (filter === 'active') return !task.done;
      return true;
    });

    $('#taskList').innerHTML = list.length
      ? list.map(taskHTML).join('')
      : '<div class="empty">No tasks here yet. Add one above.</div>';
  }

  // NOTES
  function renderNotes() {
    $('#notesTotal').textContent = data.notes.length + ' saved';

    $('#notesList').innerHTML = data.notes.length
      ? data.notes.map(note => `
          <article class="note-card">
            <h3>${escapeHTML(note.title)}</h3>
            <p>${escapeHTML(note.body)}</p>
            <button
              class="delete-btn"
              data-delete-note="${escapeHTML(note.id)}"
              aria-label="Delete note">×</button>
          </article>
        `).join('')
      : '<div class="empty" style="grid-column:1/-1">Your notes will live here.</div>';
  }

  // HOME PROGRESS
  function render() {
    const total = data.tasks.length;
    const done = data.tasks.filter(task => task.done).length;
    const percentage = total
      ? Math.round(done / total * 100)
      : 0;

    $('#progressText').innerHTML =
      percentage + '% <small>completed</small>';

    $('#progressNumber').textContent = percentage + '%';
    $('#progressBar').style.width = percentage + '%';

    $('#progressRing').style.background =
      `conic-gradient(var(--accent) ${percentage * 3.6}deg,#3b394b 0deg)`;

    $('#doneCount').textContent = done;
    $('#leftCount').textContent = total - done;
    $('#noteCount').textContent = data.notes.length;

    $('#todayLabel').textContent =
      new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      }).format(new Date()).toUpperCase();

    renderHomeTasks();
    renderTasks();
    renderNotes();
    renderXP();
  }

  // TASK FORM
  $('#taskForm').addEventListener('submit', event => {
    event.preventDefault();

    const input = $('#taskInput');
    const text = input.value.trim();

    if (!text) return;

    data.tasks.unshift({
      id: Date.now(),
      text,
      done: false,
      xpAwarded: false
    });

    input.value = '';

    save();
    render();
    toast('Task added');
  });

  // NOTE FORM
  $('#noteForm').addEventListener('submit', event => {
    event.preventDefault();

    const title = $('#noteTitle').value.trim();
    const body = $('#noteBody').value.trim();

    if (!title || !body) {
      toast('Add a title and some text');
      return;
    }

    data.notes.unshift({
      id: Date.now(),
      title,
      body,
      date: new Date().toISOString()
    });

    $('#noteTitle').value = '';
    $('#noteBody').value = '';

    save();
    render();
    toast('Note saved');
  });

  // CLICK HANDLERS
  document.addEventListener('click', event => {
    const target = event.target;

    // NAVIGATION
    const nav = target.closest('.nav-item');
    if (nav) {
      go(nav.dataset.page);
      return;
    }

    const quickNav = target.closest('[data-go]');
    if (quickNav) {
      go(quickNav.dataset.go);
      return;
    }

    // TASK FILTERS
    const filterButton = target.closest('.filter');
    if (filterButton) {
      filter = filterButton.dataset.filter;

      $$('.filter').forEach(button => {
        button.classList.toggle(
          'active',
          button === filterButton
        );
      });

      renderTasks();
      return;
    }

    // TASK COMPLETION
    const toggle = target.closest('[data-toggle]');
    if (toggle) {
      const task = data.tasks.find(
        item => String(item.id) === toggle.dataset.toggle
      );

      if (!task) return;

      task.done = !task.done;

      if (task.done && !task.xpAwarded) {
        data.xp += 10;
        task.xpAwarded = true;
        toast('+10 XP earned!');
      }

      save();
      render();
      return;
    }

    // TASK DELETION
    const deleteTask = target.closest('[data-delete-task]');
    if (deleteTask) {
      data.tasks = data.tasks.filter(
        task => String(task.id) !== deleteTask.dataset.deleteTask
      );

      save();
      render();
      toast('Task deleted');
      return;
    }

    // NOTE DELETION
    const deleteNote = target.closest('[data-delete-note]');
    if (deleteNote) {
      data.notes = data.notes.filter(
        note => String(note.id) !== deleteNote.dataset.deleteNote
      );

      save();
      render();
      toast('Note deleted');
      return;
    }

    // THEME
    if (target.closest('#themeBtn, #appearanceBtn')) {
      data.theme = data.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      save();
      return;
    }

    // EXPORT
    if (target.closest('#exportBtn')) {
      exportData();
      return;
    }

    // CLEAR DATA
    if (target.closest('#clearBtn')) {
      if (confirm(
        'Delete all tasks and notes from this device? Your XP and theme will remain.'
      )) {
        data.tasks = [];
        data.notes = [];

        save();
        render();
        toast('Tasks and notes cleared');
      }
      return;
    }

    // TIMER MODES
    const mode = target.closest('.mode');
    if (mode) {
      $$('.mode').forEach(button => {
        button.classList.toggle('active', button === mode);
      });

      timerTotal = Number(mode.dataset.minutes) * 60;
      resetTimer();
      return;
    }

    // TIMER START / PAUSE
    if (target.closest('#timerStart')) {
      startTimer();
      return;
    }

    // TIMER RESET
    if (target.closest('#timerReset')) {
      resetTimer();
    }
  });

  // THEME
  function applyTheme() {
    document.body.classList.toggle(
      'light',
      data.theme === 'light'
    );
  }

  // EXPORT
  function exportData() {
    try {
      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'nesco-backup.json';

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast('Backup downloaded');
    } catch (error) {
      console.error('Export failed:', error);
      toast('Could not export data');
    }
  }

  // FOCUS TIMER
  function showTimer() {
    const minutes = Math.floor(timerLeft / 60);
    const seconds = timerLeft % 60;

    $('#timerDisplay').textContent =
      String(minutes).padStart(2, '0') + ':' +
      String(seconds).padStart(2, '0');

    const progress = timerTotal
      ? timerLeft / timerTotal
      : 1;

    $('#timerCircle').style.strokeDashoffset =
      603 * (1 - progress);
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
    $('#timerStart').textContent = 'Resume';
  }

  function resetTimer() {
    stopTimer();

    timerLeft = timerTotal;

    $('#timerStart').textContent = 'Start focus';
    $('#timerStatus').textContent = 'READY WHEN YOU ARE';

    showTimer();
  }

  function startTimer() {
    if (timerId) {
      stopTimer();
      return;
    }

    if (timerLeft <= 0) {
      timerLeft = timerTotal;
    }

    $('#timerStart').textContent = 'Pause';
    $('#timerStatus').textContent = 'STAY IN THE MOMENT';

    timerId = setInterval(() => {
      timerLeft--;
      showTimer();

      if (timerLeft <= 0) {
        stopTimer();

        $('#timerStatus').textContent = 'SESSION COMPLETE';
        $('#timerStart').textContent = 'Start again';

        if (navigator.vibrate) {
          navigator.vibrate([150, 80, 150]);
        }

        toast('Focus session complete!');
      }
    }, 1000);
  }

  // INITIALIZE APP
  applyTheme();
  render();
  showTimer();

  // OFFLINE SERVICE WORKER
  if ('serviceWorker' in navigator &&
      location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .catch(error => {
          console.error('Service worker registration failed:', error);
        });
    });
  }

})();
      
