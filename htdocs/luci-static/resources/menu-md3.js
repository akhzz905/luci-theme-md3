'use strict';
'require baseclass';
'require ui';

return baseclass.extend({
	__init__: function() {
		ui.menu.load().then(L.bind(this.render, this));
	},

	getIconSvg: function(name) {
		var shapes = {
			status: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
			system: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
			services: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><circle cx="7" cy="7" r="0.8" fill="currentColor" stroke="none"/><circle cx="7" cy="17" r="0.8" fill="currentColor" stroke="none"/>',
			network: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/>',
			nas: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
			vpn: '<path d="M12 3 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6l-8-3Z"/>',
			logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'
		};
		var inner = shapes[name] || '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>';
		return '<svg viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>';
	},

	render: function(tree) {
		var node = tree;
		var url = '';

		this.renderModeMenu(tree);

		if (L.env.dispatchpath.length >= 3) {
			for (var i = 0; i < 3 && node; i++) {
				node = node.children[L.env.dispatchpath[i]];
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}

			if (node)
				this.renderTabMenu(node, url);
		}
	},

	renderTabMenu: function(tree, url, level) {
		var container = document.querySelector('#tabmenu');
		if (!container) return E([]);

		var ul = E('ul', { 'class': 'tabs' });
		var children = ui.menu.getChildren(tree);
		var activeNode = null;

		children.forEach(function(child) {
			var isActive = (L.env.dispatchpath[3 + (level || 0)] == child.name);
			var activeClass = isActive ? ' active' : '';
			var className = 'tabmenu-item-%s%s'.format(child.name, activeClass);

			ul.appendChild(E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, child.name) }, [ _(child.title) ])
			]));

			if (isActive)
				activeNode = child;
		});

		if (ul.children.length == 0)
			return E([]);

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	renderMainMenu: function(tree, url, level) {
		var self = this;
		var ul = level
			? E('ul', { 'class': 'md3-nav-sublist' })
			: document.querySelector('#topmenu');

		if (!ul) return E([]);

		var children = ui.menu.getChildren(tree);
		if (children.length == 0 || level > 1)
			return E([]);

		children.forEach(function(child) {
			var childUrl = url + '/' + child.name;
			var submenu = self.renderMainMenu(child, childUrl, (level || 0) + 1);
			var hasSubmenu = !!submenu.firstElementChild;

			var isActiveBranch = L.env.dispatchpath &&
				L.env.dispatchpath[1] === child.name;
			var isActiveLeaf = !hasSubmenu && L.env.dispatchpath &&
				(level ? (L.env.dispatchpath[1] === url.split('/')[1] && L.env.dispatchpath[2] === child.name)
				       : (L.env.dispatchpath[1] === child.name && L.env.dispatchpath.length <= 2));

			var liClass = 'md3-nav-item';
			if (hasSubmenu) {
				liClass += ' md3-nav-group';
				if (isActiveBranch) liClass += ' expanded';
			}

			var linkAttrs = {
				'class': 'md3-nav-link' + (isActiveLeaf ? ' active' : ''),
				'href': hasSubmenu ? '#' : L.url(url, child.name)
			};

			var linkChildren = [];
			if (!level) {
				var iconSpan = E('span', { 'class': 'md3-nav-icon' });
				iconSpan.innerHTML = self.getIconSvg(child.name);
				linkChildren.push(iconSpan);
			}

			linkChildren.push(E('span', { 'class': 'md3-nav-label' }, [ _(child.title) ]));

			if (hasSubmenu) {
				var chev = E('span', { 'class': 'md3-nav-chevron' });
				chev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" points="6 9 12 15 18 9"/></svg>';
				linkChildren.push(chev);
			}

			var linkEl = E('a', linkAttrs, linkChildren);
			var li = E('li', { 'class': liClass }, hasSubmenu ? [linkEl, submenu] : [linkEl]);

			if (hasSubmenu) {
				linkEl.addEventListener('click', function(ev) {
					ev.preventDefault();
					li.classList.toggle('expanded');
				});
			}

			ul.appendChild(li);
		});

		ul.style.display = '';
		return ul;
	},

	renderModeMenu: function(tree) {
		var self = this;
		var ul = document.querySelector('#modemenu');
		var children = ui.menu.getChildren(tree);

		children.forEach(function(child, index) {
			var isActive = L.env.requestpath.length
				? child.name === L.env.requestpath[0]
				: index === 0;

			if (ul) {
				ul.appendChild(E('li', { 'class': isActive ? 'active' : '' }, [
					E('a', { 'href': L.url(child.name) }, [ _(child.title) ])
				]));
			}

			if (isActive)
				self.renderMainMenu(child, child.name);
		});

		if (ul && ul.children.length > 1)
			ul.style.display = '';
	}
});
