/* ASAS Admin: show each sidebar section as its own page.
   Does not touch existing forms, IDs or API code. */
(function () {
  var $ = function (id) { return document.getElementById(id); };

  var PAGES = {
    "dashboard": ["Dashboard", "Welcome back! Here's what's happening with your website."],
    "projects": ["Projects", "Add, edit and remove your portfolio projects."],
    "home-content": ["Home Page Content", "Edit the text and images shown on your homepage."],
    "about-content": ["About Page Content", "Edit your company story, mission, values and documents."],
    "services": ["Services", "Manage the services your company offers."],
    "gallery": ["Photo Gallery", "Upload and organise photos for the public gallery."],
    "messages": ["Messages", "Read and reply to customer inquiries."],
    "team": ["Team Members", "Directors, architects, engineers and experts."],
    "settings": ["Company Settings", "Contact details, addresses and social links."],
    "admin-account": ["Admin Account", "Change your login email or password."]
  };

  // Styles for pages
  var style = document.createElement("style");
  style.textContent =
    ".page-view{display:none}" +
    ".page-view.active{display:block;animation:pvIn .25s ease}" +
    ".page-view>*+*{margin-top:1.75rem}" +
    "@keyframes pvIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}";
  document.head.appendChild(style);

  var main = document.querySelector("main");
  var footer = main.querySelector("footer");

  // Create one container per page
  var views = {};
  Object.keys(PAGES).forEach(function (key) {
    var d = document.createElement("div");
    d.className = "page-view";
    d.setAttribute("data-page", key);
    main.insertBefore(d, footer);
    views[key] = d;
  });

  // Dashboard page: welcome banner, overview, quick actions, recent projects
  var welcome = main.querySelector(":scope > section");
  var activity = main.querySelector(":scope > div.space-y-4");
  var messages = $("messages");
  views.messages.appendChild(messages);                 // Messages gets its own page
  views.dashboard.appendChild(welcome);
  views.dashboard.appendChild($("overviewSection"));
  views.dashboard.appendChild($("quickActionsSection"));
  views.dashboard.appendChild(activity);
  var activityGrid = activity.querySelector(".grid");
  if (activityGrid) activityGrid.className = "grid gap-6";   // recent projects now full width

  // One page per remaining section
  ["projects", "home-content", "about-content", "services", "gallery", "team", "settings", "admin-account"]
    .forEach(function (id) { views[id].appendChild($(id)); });

  // More quick-action shortcuts on the dashboard
  var grid = $("quickActionsSection").querySelector(".grid");
  [
    ["#home-content", "fa-house", "bg-orange-50 text-brand-orange", "Edit Home Page", "Banner, stats, contact"],
    ["#about-content", "fa-circle-info", "bg-blue-50 text-blue-600", "Edit About Page", "Story, mission, values"],
    ["#team", "fa-users", "bg-purple-50 text-purple-600", "Team Members", "Directors and engineers"],
    ["#settings", "fa-gear", "bg-green-50 text-green-600", "Company Settings", "Phones, address, social"]
  ].forEach(function (c) {
    var a = document.createElement("a");
    a.href = c[0];
    a.className = "flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-orange-300 hover:shadow-sm";
    a.innerHTML = '<span class="flex h-11 w-11 items-center justify-center rounded-xl ' + c[2] + '"><i class="fas ' + c[1] + '"></i></span>' +
      '<span><b class="block text-sm">' + c[3] + '</b><small class="text-xs text-slate-500">' + c[4] + '</small></span>';
    grid.appendChild(a);
  });

  // Router
  var title = document.querySelector("header h1");
  var subtitle = document.querySelector("header p.hidden");
  var links = document.querySelectorAll("#sidebar nav a.sidebar-link");

  function currentPage() {
    var p = (location.hash || "#dashboard").slice(1);
    return views[p] ? p : "dashboard";
  }

  function show() {
    var page = currentPage();
    Object.keys(views).forEach(function (k) { views[k].classList.toggle("active", k === page); });
    title.textContent = PAGES[page][0];
    if (subtitle) subtitle.textContent = PAGES[page][1];
    document.title = PAGES[page][0] + " | ASAS Admin";
    links.forEach(function (l) {
      var href = l.getAttribute("href") || "";
      var on = page === "dashboard" ? href === "dashboard.html" : href === "#" + page;
      l.classList.toggle("active", on);
    });
    window.scrollTo(0, 0);
  }

  // The "Dashboard" sidebar link points to dashboard.html; treat it as #dashboard
  links.forEach(function (l) {
    if (l.getAttribute("href") === "dashboard.html") {
      l.addEventListener("click", function (e) { e.preventDefault(); location.hash = "dashboard"; show(); });
    }
  });

  window.addEventListener("hashchange", show);
  show();
})();
