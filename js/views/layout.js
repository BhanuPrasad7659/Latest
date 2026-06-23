/**
 * CogMedi Hospital Management System - View Layout Engine
 * Dynamically wraps dashboard content with responsive Topbar, Sidebar, Breadcrumbs, and Footer.
 * Avoids HTML duplication and enforces Role-Based Access Control (RBAC).
 */

(function (window) {
  'use strict';

  const layout = {};

  // Map of sidebar items per role
  const SIDEBAR_ITEMS = [
    { name: 'Dashboard', path: 'dashboard', icon: 'layout-dashboard', roles: ['Admin', 'Receptionist', 'Doctor', 'LabTechnician', 'Pharmacist', 'BillingOfficer', 'DischargeOfficer'] },
    { name: 'Admission', path: 'admission.html', icon: 'user-plus', roles: ['Admin', 'Receptionist'] },
    { name: 'EHR Records', path: 'ehr.html', icon: 'file-text', roles: ['Admin', 'Doctor'] },
    { name: 'Lab Orders', path: 'lab_orders.html', icon: 'flask-conical', roles: ['Admin', 'LabTechnician'] },
    { name: 'Treatment', path: 'treatment.html', icon: 'heart-pulse', roles: ['Admin', 'Doctor'] },
    { name: 'Pharmacy', path: 'dispensing.html', icon: 'pills', roles: ['Admin', 'Pharmacist'] },
    { name: 'Billing', path: 'payments.html', icon: 'credit-card', roles: ['Admin', 'BillingOfficer'] },
    { name: 'Discharge', path: 'discharge.html', icon: 'log-out', roles: ['Admin', 'DischargeOfficer'] },
    { name: 'Reports', path: 'reports.html', icon: 'bar-chart-3', roles: ['Admin'] },
    { name: 'Settings', path: 'settings.html', icon: 'settings', roles: ['Admin', 'Receptionist', 'Doctor', 'LabTechnician', 'Pharmacist', 'BillingOfficer', 'DischargeOfficer'] }
  ];

  // Helper to determine active dashboard path depending on role
  function getDashboardPath(role) {
    switch (role) {
      case 'LabTechnician': return 'lab.html';
      case 'BillingOfficer': return 'billing.html';
      case 'DischargeOfficer': return 'discharge.html'; // Points directly to the discharge operations
      default: return role.toLowerCase() + '.html';
    }
  }

  // Dynamically load CSS/JS CDN assets into document head
  function injectHeadDependencies() {
    const head = document.head;

    // 1. Google Fonts
    if (!document.getElementById('google-fonts')) {
      const fontsLink = document.createElement('link');
      fontsLink.id = 'google-fonts';
      fontsLink.rel = 'stylesheet';
      fontsLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap';
      head.appendChild(fontsLink);
    }

    // 2. Tailwind CSS Play CDN (v3 - extremely reliable for in-browser compiling)
    if (!document.getElementById('tailwind-cdn')) {
      const tailwindScript = document.createElement('script');
      tailwindScript.id = 'tailwind-cdn';
      tailwindScript.src = 'https://cdn.tailwindcss.com';
      head.appendChild(tailwindScript);

      // Tailwind Config for custom medical theme
      tailwindScript.onload = function () {
        window.tailwind.config = {
          theme: {
            extend: {
              colors: {
                medical: {
                  50: '#f0f7ff',
                  100: '#e0effe',
                  200: '#bae2fd',
                  300: '#7ccbfd',
                  400: '#38b0f8',
                  500: '#0ea5e9',
                  600: '#0284c7',
                  700: '#0369a1',
                  800: '#07557e',
                  900: '#0c4767',
                  950: '#072e43'
                }
              },
              fontFamily: {
                sans: ['Inter', 'sans-serif'],
                display: ['Outfit', 'sans-serif']
              },
              boxShadow: {
                premium: '0 4px 20px -2px rgba(14, 165, 233, 0.08), 0 2px 8px -1px rgba(14, 165, 233, 0.04)',
                'premium-hover': '0 10px 25px -3px rgba(14, 165, 233, 0.15), 0 4px 12px -2px rgba(14, 165, 233, 0.08)',
                glass: '0 8px 32px 0 rgba(31, 38, 135, 0.07)'
              }
            }
          }
        };
      };
    }

    // 3. Lucide Icons CDN
    if (!document.getElementById('lucide-cdn')) {
      const lucideScript = document.createElement('script');
      lucideScript.id = 'lucide-cdn';
      lucideScript.src = 'https://unpkg.com/lucide@latest';
      head.appendChild(lucideScript);

      lucideScript.onload = function () {
        // Run initial icon rendering
        window.lucide.createIcons();
      };
    }

    // 4. Custom global stylesheet link
    if (!document.getElementById('global-styles')) {
      const stylesLink = document.createElement('link');
      stylesLink.id = 'global-styles';
      stylesLink.rel = 'stylesheet';
      stylesLink.href = '../css/styles.css';
      head.appendChild(stylesLink);
    }
  }

  // Build and inject layout
  layout.build = function (requiredRole) {
    // 1. Session authorization gate check
    if (!window.authController.checkSession(requiredRole)) {
      return; // Stop if redirecting
    }

    const currentUser = window.hospitalModel.getCurrentUser();
    const currentFile = window.location.pathname.split('/').pop() || 'admin.html';
    
    // Inject CDN dependencies
    injectHeadDependencies();

    // Store original body content (the specific dashboard UI content)
    const mainContentElement = document.getElementById('main-content');
    const pageSpecificHtml = mainContentElement ? mainContentElement.innerHTML : document.body.innerHTML;

    // Empty body to render layout
    document.body.innerHTML = '';
    document.body.className = 'bg-slate-50 text-slate-900 antialiased overflow-x-hidden font-sans';

    // 2. Build the Master Layout Container
    const layoutWrapper = document.createElement('div');
    layoutWrapper.className = 'min-h-screen flex flex-col relative';

    // --- TOP NAVBAR ---
    const navbarHtml = `
      <nav class="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur-md md:px-6">
        <div class="flex items-center gap-3">
          <button id="sidebar-toggle-btn" class="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none cursor-pointer">
            <i data-lucide="menu" class="h-6 w-6"></i>
          </button>
          <div class="flex items-center gap-2 cursor-pointer" onclick="window.location.href='../index.html'">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-medical-600 to-medical-400 text-white shadow-md shadow-medical-200">
              <i data-lucide="stethoscope" class="h-6 w-6"></i>
            </div>
            <span class="hidden font-display text-xl font-bold tracking-tight text-slate-800 sm:block">
              CogMedi<span class="text-medical-500">Hospital</span>
            </span>
          </div>
        </div>
        
        <!-- Search -->
        <div class="hidden max-w-md flex-1 px-4 md:block">
          <div class="relative">
            <i data-lucide="search" class="absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"></i>
            <input type="text" placeholder="Search patients, records, lab orders..." class="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-medical-400 focus:bg-white focus:ring-2 focus:ring-medical-100" />
          </div>
        </div>

        <!-- Right Tools -->
        <div class="flex items-center gap-3">
          <!-- Notification Bell -->
          <div class="relative">
            <button id="notif-bell-btn" class="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer">
              <i data-lucide="bell" class="h-5.5 w-5.5"></i>
              <span class="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
            <!-- Notifications Dropdown -->
            <div id="notif-dropdown" class="hidden absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-premium ring-1 ring-black/5">
              <div class="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                <span class="font-semibold text-sm text-slate-800">Notifications</span>
                <span class="text-xs text-medical-600 hover:underline cursor-pointer">Mark all as read</span>
              </div>
              <div class="max-h-60 overflow-y-auto py-1 text-xs">
                <div class="px-3 py-2.5 rounded-xl bg-medical-50/30 hover:bg-slate-50 transition-colors cursor-pointer flex flex-col gap-0.5">
                  <div class="flex items-center justify-between">
                    <span class="text-slate-700 font-medium">New admission: Patient Rakesh Patel</span>
                    <span class="h-1.5 w-1.5 rounded-full bg-medical-500"></span>
                  </div>
                  <span class="text-[10px] text-slate-400">5 mins ago</span>
                </div>
                <div class="px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer flex flex-col gap-0.5">
                  <div class="flex items-center justify-between">
                    <span class="text-slate-700">Lab Report Completed for Sunita Rao</span>
                  </div>
                  <span class="text-[10px] text-slate-400">1 hour ago</span>
                </div>
              </div>
            </div>
          </div>

          <div class="h-6 w-px bg-slate-200"></div>

          <!-- Profile Dropdown -->
          <div class="relative">
            <button id="profile-dropdown-btn" class="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100 transition-colors cursor-pointer">
              <img src="${currentUser.avatar}" alt="${currentUser.name}" class="h-8 w-8 rounded-full border border-medical-200 object-cover shadow-sm" />
              <div class="hidden text-left md:block">
                <div class="text-xs font-semibold text-slate-700">${currentUser.name}</div>
                <div class="text-[10px] font-medium text-medical-600">${currentUser.role}</div>
              </div>
              <i data-lucide="chevron-down" class="hidden h-4 w-4 text-slate-400 md:block"></i>
            </button>
            <!-- Dropdown Menu -->
            <div id="profile-menu" class="hidden absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-premium ring-1 ring-black/5">
              <div class="px-3 py-2 border-b border-slate-100">
                <div class="text-sm font-semibold text-slate-800">${currentUser.name}</div>
                <div class="text-xs text-slate-500">${currentUser.username}@cogmedi.com</div>
              </div>
              <div class="py-1">
                <a href="settings.html" class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-55 transition-colors">
                  <i data-lucide="user" class="h-4 w-4 text-slate-400"></i> My Profile
                </a>
                <a href="settings.html" class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-55 transition-colors">
                  <i data-lucide="shield" class="h-4 w-4 text-slate-400"></i> Security Details
                </a>
              </div>
              <div class="border-t border-slate-100 pt-1">
                <button id="logout-btn" class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 transition-colors font-bold cursor-pointer">
                  <i data-lucide="log-out" class="h-4 w-4"></i> Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    `;

    // --- LEFT SIDEBAR (RBAC Filtering) ---
    let sidebarLinksHtml = '';
    SIDEBAR_ITEMS.forEach(item => {
      // If user role is permitted
      if (item.roles.includes(currentUser.role)) {
        // Dynamic dashboard link matching
        let linkPath = item.path;
        if (item.name === 'Dashboard') {
          linkPath = getDashboardPath(currentUser.role);
        }

        const isActive = currentFile === linkPath || (item.name === 'Dashboard' && currentFile.includes('dashboard') === false && (currentFile === 'admin.html' || currentFile === 'receptionist.html' || currentFile === 'doctor.html' || currentFile === 'lab.html' || currentFile === 'pharmacist.html' || currentFile === 'billing.html' || currentFile === 'discharge.html'));
        
        sidebarLinksHtml += `
          <a href="${linkPath}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold transition-all duration-200 ${
            isActive 
              ? 'bg-medical-50 text-medical-600 shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }">
            <i data-lucide="${item.icon}" class="h-5 w-5 shrink-0"></i>
            <span class="sidebar-label">${item.name}</span>
          </a>
        `;
      }
    });

    const sidebarHtml = `
      <aside id="app-sidebar" class="fixed bottom-0 top-16 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-all duration-300 shadow-sm">
        <div class="flex items-center gap-3 px-6 py-4 border-b border-slate-50">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-medical-50 text-medical-600">
            <i data-lucide="activity" class="h-5 w-5 text-medical-500 animate-soft-pulse"></i>
          </div>
          <span class="sidebar-label text-[10px] font-bold text-slate-400 tracking-wider uppercase">Navigation Menu</span>
        </div>

        <nav class="flex-1 space-y-1.5 p-3 overflow-y-auto">
          ${sidebarLinksHtml}
        </nav>

        <!-- User profile status card -->
        <div class="p-4 border-t border-slate-100 bg-slate-50/50">
          <div class="flex flex-col gap-3 sidebar-label">
            <div class="flex items-center gap-3">
              <img src="${currentUser.avatar}" alt="${currentUser.name}" class="h-10 w-10 rounded-full border border-medical-200 object-cover" />
              <div class="overflow-hidden">
                <div class="truncate text-xs font-bold text-slate-800">${currentUser.name}</div>
                <div class="text-[10px] text-slate-400 uppercase font-medium">${currentUser.role.replace('Officer', ' Officer').replace('Technician', ' Tech')}</div>
              </div>
            </div>
            <button id="sidebar-logout-btn" class="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors shadow-sm w-full cursor-pointer">
              <i data-lucide="log-out" class="h-4 w-4"></i> Logout
            </button>
          </div>
        </div>
      </aside>
    `;

    // --- BREADCRUMBS TRAIL ---
    const breadcrumbName = currentFile.replace('.html', '').replace('_', ' ');
    const formattedBreadcrumb = breadcrumbName.charAt(0).toUpperCase() + breadcrumbName.slice(1);
    
    const breadcrumbHtml = `
      <div class="mb-6 flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-white/60 w-fit px-3 py-1.5 rounded-full border border-slate-100 shadow-sm backdrop-blur-xs">
        <a href="../index.html" class="flex items-center gap-1 hover:text-medical-600 transition-colors">
          <i data-lucide="home" class="h-3.5 w-3.5"></i>
        </a>
        <i data-lucide="chevron-right" class="h-3 w-3 shrink-0"></i>
        <a href="${getDashboardPath(currentUser.role)}" class="hover:text-medical-600 transition-colors">${currentUser.role} Portal</a>
        <i data-lucide="chevron-right" class="h-3 w-3 shrink-0"></i>
        <span class="text-slate-600">${formattedBreadcrumb}</span>
      </div>
    `;

    // --- HOSPITAL DETAILS FOOTER ---
    const footerHtml = `
      <footer class="bg-slate-900 text-slate-400 border-t border-slate-800 mt-auto">
        <div class="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs leading-loose">
          <div class="space-y-3 text-left">
            <span class="font-display text-lg font-bold text-white tracking-tight">
              CogMedi<span class="text-medical-400">Hospital</span>
            </span>
            <p class="text-[11px] text-slate-500 leading-relaxed">
              Smart Healthcare. Better Care. Offering cutting edge multispeciality diagnostic and treatment infrastructures.
            </p>
            <div class="flex gap-4 pt-2">
              <a href="#" class="hover:text-white"><i data-lucide="facebook" class="h-4 w-4"></i></a>
              <a href="#" class="hover:text-white"><i data-lucide="twitter" class="h-4 w-4"></i></a>
            </div>
          </div>
          
          <div class="space-y-3">
            <h4 class="font-bold text-white uppercase text-[10px] tracking-wider">Contact Info</h4>
            <ul class="space-y-2 text-[11px] text-slate-400">
              <li class="flex items-center gap-2"><i data-lucide="phone" class="h-4 text-medical-400"></i> +91 9876543210</li>
              <li class="flex items-center gap-2"><i data-lucide="mail" class="h-4 text-medical-400"></i> info@cogmedi.com</li>
              <li class="flex items-center gap-2"><i data-lucide="globe" class="h-4 text-medical-400"></i> www.cogmedi.com</li>
            </ul>
          </div>

          <div class="space-y-3">
            <h4 class="font-bold text-white uppercase text-[10px] tracking-wider">Location</h4>
            <div class="flex gap-2 text-[11px] text-slate-400">
              <i data-lucide="map-pin" class="h-4 text-medical-400 shrink-0"></i>
              <div>
                <p class="font-bold text-slate-300">CogMedi Multispeciality Hospital</p>
                <p class="text-slate-500">Hyderabad, Telangana, India</p>
              </div>
            </div>
          </div>
        </div>
        <div class="border-t border-slate-800 bg-slate-950 px-4 py-4 text-center text-[10px] text-slate-600">
          &copy; ${new Date().getFullYear()} CogMedi Hospital Management System. All rights reserved.
        </div>
      </footer>
    `;

    // 3. Put Layout together and inject
    const wrapper = document.createElement('div');
    wrapper.className = 'flex-1 flex flex-col min-w-0 min-h-[calc(100vh-4rem)] transition-all duration-300 pl-64';
    wrapper.id = 'layout-content-wrapper';

    const mainContainer = document.createElement('main');
    mainContainer.className = 'flex-1 p-4 md:p-6 lg:p-8 gradient-mesh flex flex-col';
    
    // Inject breadcrumbs and page specific html into main
    mainContainer.innerHTML = breadcrumbHtml + pageSpecificHtml;

    // Append main and footer to wrapper
    wrapper.appendChild(mainContainer);
    wrapper.appendChild(document.createRange().createContextualFragment(footerHtml));

    // Append navbar, sidebar, and content wrapper to layout
    layoutWrapper.appendChild(document.createRange().createContextualFragment(navbarHtml));
    layoutWrapper.appendChild(document.createRange().createContextualFragment(sidebarHtml));
    layoutWrapper.appendChild(wrapper);

    document.body.appendChild(layoutWrapper);

    // --- EVENT LISTENERS & DOM HANDLERS ---

    // Toggle Sidebar collapse
    let isSidebarOpen = true;
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    const sidebar = document.getElementById('app-sidebar');
    const contentWrapper = document.getElementById('layout-content-wrapper');
    const labels = document.querySelectorAll('.sidebar-label');

    if (toggleBtn && sidebar && contentWrapper) {
      toggleBtn.addEventListener('click', function () {
        isSidebarOpen = !isSidebarOpen;
        if (isSidebarOpen) {
          sidebar.classList.remove('w-20');
          sidebar.classList.add('w-64');
          contentWrapper.classList.remove('pl-20');
          contentWrapper.classList.add('pl-64');
          labels.forEach(l => l.classList.remove('hidden'));
        } else {
          sidebar.classList.remove('w-64');
          sidebar.classList.add('w-20');
          contentWrapper.classList.remove('pl-64');
          contentWrapper.classList.add('pl-20');
          labels.forEach(l => l.classList.add('hidden'));
        }
      });
    }

    // Toggle Profile Menu
    const profileBtn = document.getElementById('profile-dropdown-btn');
    const profileMenu = document.getElementById('profile-menu');
    if (profileBtn && profileMenu) {
      profileBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        profileMenu.classList.toggle('hidden');
        document.getElementById('notif-dropdown')?.classList.add('hidden'); // Close others
      });
    }

    // Toggle Notifications Menu
    const notifBtn = document.getElementById('notif-bell-btn');
    const notifDropdown = document.getElementById('notif-dropdown');
    if (notifBtn && notifDropdown) {
      notifBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        notifDropdown.classList.toggle('hidden');
        profileMenu?.classList.add('hidden'); // Close others
      });
    }

    // Close dropdowns on document click
    document.addEventListener('click', function () {
      profileMenu?.classList.add('hidden');
      notifDropdown?.classList.add('hidden');
    });

    // Hook Logouts
    const handleLogout = function () {
      if (window.confirm('Are you sure you want to log out of the portal?')) {
        window.authController.logout();
      }
    };
    
    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    document.getElementById('sidebar-logout-btn')?.addEventListener('click', handleLogout);

    // Run Lucide icon rendering again to paint new icons
    if (window.lucide) {
      window.lucide.createIcons();
    } else {
      // Check every 100ms if Lucide is ready (handles slow CDN loading)
      const interval = setInterval(function () {
        if (window.lucide) {
          window.lucide.createIcons();
          clearInterval(interval);
        }
      }, 100);
    }
  };

  // Bind to window global object
  window.layout = layout;

})(window);
