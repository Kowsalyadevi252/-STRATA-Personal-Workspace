/* ==========================================================================
   StrataStore — Persistent Browser Storage Layer (localStorage)
   Handles multi-user accounts, session management, reset tokens, and
   strictly owner-scoped project CRUD + analytics aggregations.
   ========================================================================== */
(function (global) {
  'use strict';

  var KEYS = {
    users: 'strata_html_users',
    projects: 'strata_html_projects',
    session: 'strata_html_session',
    resets: 'strata_html_resets',
    theme: 'strata_html_theme',
  };

  var STATUSES = ['Planning', 'In Progress', 'In Review', 'Completed', 'On Hold'];
  var PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
  var CATEGORIES = [
    'Product',
    'Engineering',
    'Design',
    'Marketing',
    'Operations',
    'Research',
    'Personal',
    'Other',
  ];
  var PRIORITY_WEIGHT = { Low: 1, Medium: 2, High: 3, Urgent: 4 };
  var AVATAR_COLORS = [
    '#4f46e5',
    '#0891b2',
    '#059669',
    '#d97706',
    '#e11d48',
    '#7c3aed',
    '#2563eb',
    '#0f766e',
  ];

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function safeUser(user) {
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      jobTitle: user.jobTitle || '',
      bio: user.bio || '',
      avatarColor: user.avatarColor || AVATAR_COLORS[0],
      preferences: {
        theme: (user.preferences && user.preferences.theme) || 'light',
        defaultView: (user.preferences && user.preferences.defaultView) || 'table',
        timezone: (user.preferences && user.preferences.timezone) || 'UTC',
      },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLoginAt: user.lastLoginAt,
    };
  }

  function getCurrentSession() {
    return read(KEYS.session, null);
  }

  function setSession(user) {
    write(KEYS.session, {
      userId: user.id,
      tokenVersion: user.tokenVersion || 0,
      createdAt: new Date().toISOString(),
    });
  }

  function clearSession() {
    localStorage.removeItem(KEYS.session);
  }

  function getCurrentUser() {
    var session = getCurrentSession();
    if (!session || !session.userId) return null;
    var users = read(KEYS.users, []);
    var user = users.find(function (u) {
      return u.id === session.userId;
    });
    if (!user || (user.tokenVersion || 0) !== (session.tokenVersion || 0)) {
      clearSession();
      return null;
    }
    return safeUser(user);
  }

  function requireUserRecord() {
    var session = getCurrentSession();
    if (!session || !session.userId) {
      throw new Error('Authentication required. Please sign in.');
    }
    var users = read(KEYS.users, []);
    var idx = users.findIndex(function (u) {
      return u.id === session.userId;
    });
    if (idx === -1 || (users[idx].tokenVersion || 0) !== (session.tokenVersion || 0)) {
      clearSession();
      throw new Error('Your session has expired. Please sign in again.');
    }
    return { users: users, idx: idx, user: users[idx] };
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isStrongPassword(password) {
    return (
      typeof password === 'string' &&
      password.length >= 8 &&
      /[A-Za-z]/.test(password) &&
      /[0-9]/.test(password)
    );
  }

  /* ---------------- Auth API ---------------- */
  async function register(input) {
    var name = String(input.name || '').trim();
    var email = String(input.email || '').trim().toLowerCase();
    var password = String(input.password || '');

    if (name.length < 2) throw { field: 'name', message: 'Name must be at least 2 characters.' };
    if (!isValidEmail(email))
      throw { field: 'email', message: 'Please enter a valid email address.' };
    if (!isStrongPassword(password))
      throw {
        field: 'password',
        message: 'Password must be 8+ characters with at least one letter and one number.',
      };

    var users = read(KEYS.users, []);
    if (
      users.some(function (u) {
        return u.email === email;
      })
    ) {
      throw { field: 'email', message: 'An account with this email already exists.' };
    }

    var now = new Date().toISOString();
    var user = {
      id: global.StrataCrypto.generateId('usr'),
      name: name,
      email: email,
      passwordHash: await global.StrataCrypto.hashPassword(password),
      jobTitle: '',
      bio: '',
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      preferences: {
        theme: localStorage.getItem(KEYS.theme) || 'light',
        defaultView: 'table',
        timezone: 'UTC',
      },
      tokenVersion: 0,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    users.push(user);
    write(KEYS.users, users);
    setSession(user);
    return safeUser(user);
  }

  async function login(input) {
    var email = String(input.email || '').trim().toLowerCase();
    var password = String(input.password || '');

    if (!isValidEmail(email))
      throw { field: 'email', message: 'Please enter a valid email address.' };
    if (!password) throw { field: 'password', message: 'Password is required.' };

    var users = read(KEYS.users, []);
    var idx = users.findIndex(function (u) {
      return u.email === email;
    });
    if (idx === -1) throw new Error('Invalid email or password.');

    var ok = await global.StrataCrypto.verifyPassword(password, users[idx].passwordHash);
    if (!ok) throw new Error('Invalid email or password.');

    users[idx].lastLoginAt = new Date().toISOString();
    write(KEYS.users, users);
    setSession(users[idx]);
    return safeUser(users[idx]);
  }

  function logout() {
    clearSession();
  }

  function logoutAll() {
    var ctx = requireUserRecord();
    ctx.user.tokenVersion = (ctx.user.tokenVersion || 0) + 1;
    ctx.user.updatedAt = new Date().toISOString();
    write(KEYS.users, ctx.users);
    clearSession();
  }

  async function createResetToken(emailInput) {
    var email = String(emailInput || '').trim().toLowerCase();
    if (!isValidEmail(email))
      throw { field: 'email', message: 'Please enter a valid email address.' };

    var users = read(KEYS.users, []);
    var user = users.find(function (u) {
      return u.email === email;
    });
    if (!user) {
      return {
        message:
          'If an account exists for that email, a one-time password reset token has been created.',
        previewToken: null,
      };
    }

    var rawToken = global.StrataCrypto.randomHex(20);
    var tokenHash = await global.StrataCrypto.sha256Hex(rawToken);
    var resets = read(KEYS.resets, []).filter(function (r) {
      return r.userId !== user.id && r.expiresAt > Date.now();
    });
    resets.push({
      userId: user.id,
      tokenHash: tokenHash,
      expiresAt: Date.now() + 30 * 60 * 1000,
    });
    write(KEYS.resets, resets);

    return {
      message:
        'A local one-time reset token has been generated (expires in 30 minutes). Because this edition runs without an email server, use the link below to reset your password.',
      previewToken: rawToken,
    };
  }

  async function resetPassword(rawToken, newPassword) {
    if (!isStrongPassword(newPassword)) {
      throw new Error('Password must be 8+ characters with at least one letter and one number.');
    }

    var tokenHash = await global.StrataCrypto.sha256Hex(String(rawToken || ''));
    var resets = read(KEYS.resets, []);
    var match = resets.find(function (r) {
      return r.tokenHash === tokenHash && r.expiresAt > Date.now();
    });
    if (!match) {
      throw new Error('This reset link is invalid or has expired. Please request a new one.');
    }

    var users = read(KEYS.users, []);
    var idx = users.findIndex(function (u) {
      return u.id === match.userId;
    });
    if (idx === -1) throw new Error('Account no longer exists.');

    users[idx].passwordHash = await global.StrataCrypto.hashPassword(newPassword);
    users[idx].tokenVersion = (users[idx].tokenVersion || 0) + 1;
    users[idx].updatedAt = new Date().toISOString();
    users[idx].lastLoginAt = new Date().toISOString();
    write(KEYS.users, users);

    write(
      KEYS.resets,
      resets.filter(function (r) {
        return r.userId !== match.userId;
      })
    );

    setSession(users[idx]);
    return safeUser(users[idx]);
  }

  /* ---------------- Profile API ---------------- */
  function updateProfile(patch) {
    var ctx = requireUserRecord();
    if (patch.name !== undefined) {
      var trimmed = String(patch.name).trim();
      if (trimmed.length < 2) throw { field: 'name', message: 'Name must be at least 2 characters.' };
      ctx.user.name = trimmed;
    }
    if (patch.jobTitle !== undefined) ctx.user.jobTitle = String(patch.jobTitle).trim().slice(0, 80);
    if (patch.bio !== undefined) ctx.user.bio = String(patch.bio).trim().slice(0, 320);
    if (patch.avatarColor && AVATAR_COLORS.includes(patch.avatarColor)) {
      ctx.user.avatarColor = patch.avatarColor;
    }
    if (patch.preferences) {
      ctx.user.preferences = {
        theme: patch.preferences.theme || ctx.user.preferences.theme || 'light',
        defaultView: patch.preferences.defaultView || ctx.user.preferences.defaultView || 'table',
        timezone: patch.preferences.timezone || ctx.user.preferences.timezone || 'UTC',
      };
    }
    ctx.user.updatedAt = new Date().toISOString();
    write(KEYS.users, ctx.users);
    return safeUser(ctx.user);
  }

  async function changePassword(currentPassword, newPassword) {
    var ctx = requireUserRecord();
    var ok = await global.StrataCrypto.verifyPassword(currentPassword, ctx.user.passwordHash);
    if (!ok) {
      throw { field: 'currentPassword', message: 'Your current password is incorrect.' };
    }
    if (currentPassword === newPassword) {
      throw {
        field: 'newPassword',
        message: 'New password must be different from your current password.',
      };
    }
    if (!isStrongPassword(newPassword)) {
      throw {
        field: 'newPassword',
        message: 'Password must be 8+ characters with at least one letter and one number.',
      };
    }
    ctx.user.passwordHash = await global.StrataCrypto.hashPassword(newPassword);
    ctx.user.tokenVersion = (ctx.user.tokenVersion || 0) + 1;
    ctx.user.updatedAt = new Date().toISOString();
    write(KEYS.users, ctx.users);
    setSession(ctx.user);
    return safeUser(ctx.user);
  }

  function exportUserData() {
    var ctx = requireUserRecord();
    var projects = read(KEYS.projects, []).filter(function (p) {
      return p.owner === ctx.user.id;
    });
    return {
      exportedAt: new Date().toISOString(),
      storageEngine: 'browser-localStorage',
      account: safeUser(ctx.user),
      projects: projects,
    };
  }

  async function deleteAccount(password) {
    var ctx = requireUserRecord();
    var ok = await global.StrataCrypto.verifyPassword(password, ctx.user.passwordHash);
    if (!ok) throw new Error('Incorrect password. Account deletion cancelled.');

    var remainingProjects = read(KEYS.projects, []).filter(function (p) {
      return p.owner !== ctx.user.id;
    });
    write(KEYS.projects, remainingProjects);

    var remainingUsers = ctx.users.filter(function (u) {
      return u.id !== ctx.user.id;
    });
    write(KEYS.users, remainingUsers);

    var remainingResets = read(KEYS.resets, []).filter(function (r) {
      return r.userId !== ctx.user.id;
    });
    write(KEYS.resets, remainingResets);

    clearSession();
  }

  /* ---------------- Projects API (Owner-Scoped) ---------------- */
  function getOwnedProjects() {
    var ctx = requireUserRecord();
    return read(KEYS.projects, []).filter(function (p) {
      return p.owner === ctx.user.id;
    });
  }

  function listProjects(query) {
    var q = query || {};
    var items = getOwnedProjects();
    var search = String(q.search || '').trim().toLowerCase();

    if (q.status && q.status !== 'all') {
      items = items.filter(function (p) { return p.status === q.status; });
    }
    if (q.priority && q.priority !== 'all') {
      items = items.filter(function (p) { return p.priority === q.priority; });
    }
    if (q.category && q.category !== 'all') {
      items = items.filter(function (p) { return p.category === q.category; });
    }
    if (search) {
      items = items.filter(function (p) {
        var hay = [p.title, p.description, p.category, (p.tags || []).join(' ')].join(' ').toLowerCase();
        return hay.includes(search);
      });
    }

    var sortBy = q.sortBy || 'updatedAt';
    var dir = q.sortOrder === 'asc' ? 1 : -1;

    items.sort(function (a, b) {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
        return a.isPinned ? -1 : 1;
      }
      var va = a[sortBy];
      var vb = b[sortBy];
      if (sortBy === 'priorityWeight') {
        return ((PRIORITY_WEIGHT[a.priority] || 2) - (PRIORITY_WEIGHT[b.priority] || 2)) * dir;
      }
      if (sortBy === 'progress') {
        return ((Number(va) || 0) - (Number(vb) || 0)) * dir;
      }
      if (sortBy === 'title') {
        return String(va || '').localeCompare(String(vb || '')) * dir;
      }
      if (sortBy === 'dueDate') {
        if (!va && !vb) return 0;
        if (!va) return 1;
        if (!vb) return -1;
        return (new Date(va).getTime() - new Date(vb).getTime()) * dir;
      }
      return (new Date(va || 0).getTime() - new Date(vb || 0).getTime()) * dir;
    });

    var page = Math.max(1, Number(q.page) || 1);
    var limit = Math.max(1, Number(q.limit) || 12);
    var total = items.length;
    var totalPages = Math.max(1, Math.ceil(total / limit));
    var safePage = Math.min(page, totalPages);
    var start = (safePage - 1) * limit;

    return {
      projects: items.slice(start, start + limit),
      pagination: { total: total, page: safePage, limit: limit, totalPages: totalPages },
    };
  }

  function getProjectById(id) {
    var ctx = requireUserRecord();
    var all = read(KEYS.projects, []);
    var found = all.find(function (p) {
      return p.id === id && p.owner === ctx.user.id;
    });
    if (!found) throw new Error('Project not found.');
    return found;
  }

  function createProject(data) {
    var ctx = requireUserRecord();
    var title = String(data.title || '').trim();
    if (title.length < 2) throw { field: 'title', message: 'Title must be at least 2 characters.' };

    var now = new Date().toISOString();
    var status = STATUSES.includes(data.status) ? data.status : 'Planning';
    var progress = status === 'Completed' ? 100 : Math.max(0, Math.min(100, Number(data.progress) || 0));

    var project = {
      id: global.StrataCrypto.generateId('prj'),
      owner: ctx.user.id,
      title: title.slice(0, 120),
      description: String(data.description || '').trim().slice(0, 2000),
      category: CATEGORIES.includes(data.category) ? data.category : 'Product',
      status: status,
      priority: PRIORITIES.includes(data.priority) ? data.priority : 'Medium',
      progress: progress,
      dueDate: data.dueDate ? String(data.dueDate) : null,
      tags: Array.isArray(data.tags)
        ? Array.from(new Set(data.tags.map(function (t) { return String(t).trim().toLowerCase(); }).filter(Boolean))).slice(0, 8)
        : [],
      isPinned: Boolean(data.isPinned),
      milestones: [],
      createdAt: now,
      updatedAt: now,
    };

    var all = read(KEYS.projects, []);
    all.unshift(project);
    write(KEYS.projects, all);
    return project;
  }

  function updateProject(id, patch) {
    var ctx = requireUserRecord();
    var all = read(KEYS.projects, []);
    var idx = all.findIndex(function (p) {
      return p.id === id && p.owner === ctx.user.id;
    });
    if (idx === -1) throw new Error('Project not found.');

    var project = all[idx];
    if (patch.title !== undefined) {
      var title = String(patch.title).trim();
      if (title.length < 2) throw { field: 'title', message: 'Title must be at least 2 characters.' };
      project.title = title.slice(0, 120);
    }
    if (patch.description !== undefined) project.description = String(patch.description).trim().slice(0, 2000);
    if (patch.category && CATEGORIES.includes(patch.category)) project.category = patch.category;
    if (patch.status && STATUSES.includes(patch.status)) project.status = patch.status;
    if (patch.priority && PRIORITIES.includes(patch.priority)) project.priority = patch.priority;
    if (patch.progress !== undefined) project.progress = Math.max(0, Math.min(100, Number(patch.progress) || 0));
    if (patch.status === 'Completed') project.progress = 100;
    if (patch.dueDate !== undefined) project.dueDate = patch.dueDate ? String(patch.dueDate) : null;
    if (Array.isArray(patch.tags)) {
      project.tags = Array.from(new Set(patch.tags.map(function (t) { return String(t).trim().toLowerCase(); }).filter(Boolean))).slice(0, 8);
    }
    if (patch.isPinned !== undefined) project.isPinned = Boolean(patch.isPinned);

    project.updatedAt = new Date().toISOString();
    all[idx] = project;
    write(KEYS.projects, all);
    return project;
  }

  function deleteProject(id) {
    var ctx = requireUserRecord();
    var all = read(KEYS.projects, []);
    var next = all.filter(function (p) {
      return !(p.id === id && p.owner === ctx.user.id);
    });
    if (next.length === all.length) throw new Error('Project not found.');
    write(KEYS.projects, next);
  }

  function syncMilestones(project) {
    if (project.milestones.length > 0) {
      var done = project.milestones.filter(function (m) { return m.completed; }).length;
      project.progress = Math.round((done / project.milestones.length) * 100);
    }
  }

  function addMilestone(projectId, title) {
    var clean = String(title || '').trim();
    if (!clean) throw new Error('Milestone title cannot be empty.');
    var ctx = requireUserRecord();
    var all = read(KEYS.projects, []);
    var idx = all.findIndex(function (p) { return p.id === projectId && p.owner === ctx.user.id; });
    if (idx === -1) throw new Error('Project not found.');

    var project = all[idx];
    project.milestones = project.milestones || [];
    project.milestones.push({
      id: global.StrataCrypto.generateId('ms'),
      title: clean.slice(0, 160),
      completed: false,
      createdAt: new Date().toISOString(),
    });
    syncMilestones(project);
    project.updatedAt = new Date().toISOString();
    write(KEYS.projects, all);
    return project;
  }

  function toggleMilestone(projectId, milestoneId) {
    var ctx = requireUserRecord();
    var all = read(KEYS.projects, []);
    var idx = all.findIndex(function (p) { return p.id === projectId && p.owner === ctx.user.id; });
    if (idx === -1) throw new Error('Project not found.');

    var project = all[idx];
    var m = (project.milestones || []).find(function (item) { return item.id === milestoneId; });
    if (!m) throw new Error('Milestone not found.');
    m.completed = !m.completed;
    syncMilestones(project);
    project.updatedAt = new Date().toISOString();
    write(KEYS.projects, all);
    return project;
  }

  function deleteMilestone(projectId, milestoneId) {
    var ctx = requireUserRecord();
    var all = read(KEYS.projects, []);
    var idx = all.findIndex(function (p) { return p.id === projectId && p.owner === ctx.user.id; });
    if (idx === -1) throw new Error('Project not found.');

    var project = all[idx];
    project.milestones = (project.milestones || []).filter(function (item) { return item.id !== milestoneId; });
    syncMilestones(project);
    project.updatedAt = new Date().toISOString();
    write(KEYS.projects, all);
    return project;
  }

  function getStats() {
    var projects = getOwnedProjects();
    var now = new Date();
    var startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var inSevenDays = startToday + 7 * 24 * 60 * 60 * 1000;

    var summary = {
      total: projects.length,
      completed: 0,
      inProgress: 0,
      inReview: 0,
      planning: 0,
      onHold: 0,
      active: 0,
      pinned: 0,
      highPriority: 0,
      overdue: 0,
      dueThisWeek: 0,
      completionRate: 0,
      avgProgress: 0,
    };

    var byStatusMap = {};
    var byPriorityMap = {};
    var progressSum = 0;

    projects.forEach(function (p) {
      byStatusMap[p.status] = (byStatusMap[p.status] || 0) + 1;
      byPriorityMap[p.priority] = (byPriorityMap[p.priority] || 0) + 1;
      progressSum += Number(p.progress) || 0;

      if (p.status === 'Completed') summary.completed++;
      if (p.status === 'In Progress') summary.inProgress++;
      if (p.status === 'In Review') summary.inReview++;
      if (p.status === 'Planning') summary.planning++;
      if (p.status === 'On Hold') summary.onHold++;
      if (p.isPinned) summary.pinned++;

      if (p.status !== 'Completed' && (p.priority === 'High' || p.priority === 'Urgent')) {
        summary.highPriority++;
      }

      if (p.dueDate && p.status !== 'Completed') {
        var dueTime = new Date(p.dueDate + (p.dueDate.length === 10 ? 'T00:00:00' : '')).getTime();
        if (dueTime < startToday) summary.overdue++;
        else if (dueTime <= inSevenDays) summary.dueThisWeek++;
      }
    });

    summary.active = summary.inProgress + summary.inReview;
    summary.completionRate = summary.total ? Math.round((summary.completed / summary.total) * 100) : 0;
    summary.avgProgress = summary.total ? Math.round(progressSum / summary.total) : 0;

    var recent = projects
      .slice()
      .sort(function (a, b) {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      })
      .slice(0, 5);

    var upcoming = projects
      .filter(function (p) { return p.dueDate && p.status !== 'Completed'; })
      .sort(function (a, b) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      })
      .slice(0, 5);

    return {
      summary: summary,
      byStatus: STATUSES.map(function (s) { return { status: s, count: byStatusMap[s] || 0 }; }),
      byPriority: PRIORITIES.map(function (pr) { return { priority: pr, count: byPriorityMap[pr] || 0 }; }),
      recent: recent,
      upcoming: upcoming,
    };
  }

  function seedStarterProjects() {
    var ctx = requireUserRecord();
    var owned = getOwnedProjects();
    if (owned.length > 0) {
      throw new Error('Starter templates can only be loaded into an empty workspace.');
    }

    function offsetDate(days) {
      var d = new Date();
      d.setDate(d.getDate() + days);
      return d.toISOString().slice(0, 10);
    }

    var now = new Date().toISOString();
    var samples = [
      {
        title: 'Q1 Product Roadmap Launch',
        description:
          'Coordinate core feature milestones, stakeholder sign-off, and release communications for the upcoming cycle.',
        category: 'Product',
        status: 'In Progress',
        priority: 'Urgent',
        progress: 67,
        dueDate: offsetDate(5),
        tags: ['roadmap', 'q1', 'launch'],
        isPinned: true,
        milestones: [
          { id: global.StrataCrypto.generateId('ms'), title: 'Finalize feature scope & success metrics', completed: true },
          { id: global.StrataCrypto.generateId('ms'), title: 'Review engineering estimates', completed: true },
          { id: global.StrataCrypto.generateId('ms'), title: 'Publish release announcement draft', completed: false },
        ],
      },
      {
        title: 'Design System Token Refresh',
        description:
          'Standardize typography scale, semantic surface colors, and dark mode contrast across all views.',
        category: 'Design',
        status: 'In Review',
        priority: 'High',
        progress: 75,
        dueDate: offsetDate(11),
        tags: ['design-system', 'ui', 'a11y'],
        isPinned: false,
        milestones: [
          { id: global.StrataCrypto.generateId('ms'), title: 'Audit color tokens', completed: true },
          { id: global.StrataCrypto.generateId('ms'), title: 'Document spacing guidelines', completed: true },
          { id: global.StrataCrypto.generateId('ms'), title: 'Verify contrast ratios', completed: true },
          { id: global.StrataCrypto.generateId('ms'), title: 'Deliver final specs', completed: false },
        ],
      },
      {
        title: 'Performance & Caching Audit',
        description:
          'Benchmark page load times, optimize rendering loops, and reduce asset payloads across mobile networks.',
        category: 'Engineering',
        status: 'Planning',
        priority: 'Medium',
        progress: 33,
        dueDate: offsetDate(18),
        tags: ['performance', 'frontend'],
        isPinned: false,
        milestones: [
          { id: global.StrataCrypto.generateId('ms'), title: 'Capture baseline metrics', completed: true },
          { id: global.StrataCrypto.generateId('ms'), title: 'Audit bundle & image sizes', completed: false },
          { id: global.StrataCrypto.generateId('ms'), title: 'Ship optimization pass', completed: false },
        ],
      },
      {
        title: 'Customer Onboarding Playbook',
        description:
          'Create a crisp self-serve welcome checklist and setup guide to help new users reach value faster.',
        category: 'Marketing',
        status: 'Completed',
        priority: 'Low',
        progress: 100,
        dueDate: offsetDate(-3),
        tags: ['onboarding', 'growth'],
        isPinned: false,
        milestones: [
          { id: global.StrataCrypto.generateId('ms'), title: 'Interview 5 recent users', completed: true },
          { id: global.StrataCrypto.generateId('ms'), title: 'Publish quickstart checklist', completed: true },
        ],
      },
    ];

    var all = read(KEYS.projects, []);
    samples.forEach(function (s, idx) {
      all.push({
        id: global.StrataCrypto.generateId('prj') + idx,
        owner: ctx.user.id,
        title: s.title,
        description: s.description,
        category: s.category,
        status: s.status,
        priority: s.priority,
        progress: s.progress,
        dueDate: s.dueDate,
        tags: s.tags,
        isPinned: s.isPinned,
        milestones: s.milestones,
        createdAt: now,
        updatedAt: now,
      });
    });
    write(KEYS.projects, all);
  }

  global.StrataStore = {
    STATUSES: STATUSES,
    PRIORITIES: PRIORITIES,
    CATEGORIES: CATEGORIES,
    AVATAR_COLORS: AVATAR_COLORS,
    THEME_KEY: KEYS.theme,
    getCurrentUser: getCurrentUser,
    register: register,
    login: login,
    logout: logout,
    logoutAll: logoutAll,
    createResetToken: createResetToken,
    resetPassword: resetPassword,
    updateProfile: updateProfile,
    changePassword: changePassword,
    exportUserData: exportUserData,
    deleteAccount: deleteAccount,
    listProjects: listProjects,
    getProjectById: getProjectById,
    createProject: createProject,
    updateProject: updateProject,
    deleteProject: deleteProject,
    addMilestone: addMilestone,
    toggleMilestone: toggleMilestone,
    deleteMilestone: deleteMilestone,
    getStats: getStats,
    seedStarterProjects: seedStarterProjects,
  };
})(window);
