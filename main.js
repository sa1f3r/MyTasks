const obsidian = require('obsidian');

const DEFAULT_SETTINGS = {
    masterFilePath: 'Tasks.md',
    statusPrefix: '@status/',
    projectPrefix: '@project/',
    priorityPrefix: '@p/',
    startDatePrefix: '🛫 ',
    dueDatePrefix: '📅 ',
    completionDatePrefix: '✅ ',
    doneStatusId: 'done',
    hideDoneUnscheduled: false,
    projectHiddenLevels: {},
    defaultHiddenLevels: [],
    statuses: [
        { id: 'todo', label: 'To Do', color: '#7f8c8d' },
        { id: 'in_progress', label: 'In Progress', color: '#f39c12' },
        { id: 'done', label: 'Done', color: '#2ecc71' }
    ]
};

const PRIORITY_LABELS = {
    1: { label: 'P1: Маловажно', class: 'tt-p1', badge: 'P1' },
    2: { label: 'P2: Низкий', class: 'tt-p2', badge: 'P2' },
    3: { label: 'P3: Средний', class: 'tt-p3', badge: 'P3' },
    4: { label: 'P4: Высокий', class: 'tt-p4', badge: 'P4' },
    5: { label: 'P5: Очень важно', class: 'tt-p5', badge: 'P5' }
};

const PASTEL_COLORS = [
    '#e06c75', '#d19a66', '#e5c07b', '#98c379', 
    '#56b6c2', '#61afef', '#c678dd', '#d16d94', 
    '#4ba3e3', '#42b883', '#f39c12', '#e74c3c'
];

/* Иконки в стиле Notion */
const NOTION_ICONS = {
    target: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4"></circle></svg>',
    folder: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>',
    calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
    tree: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><path d="M21 12h-8"></path><path d="M21 6h-8"></path><path d="M21 18h-8"></path><path d="M3 6v12"></path><path d="M3 12h4"></path></svg>',
    kanban: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><rect x="3" y="3" width="5" height="18" rx="1"></rect><rect x="11" y="3" width="5" height="12" rx="1"></rect><rect x="19" y="3" width="2" height="8" rx="1"></rect></svg>',
    start: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="13 17 18 12 13 7"></polyline><line x1="6" y1="12" x2="18" y2="12"></line></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    expand: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="7 13 12 18 17 13"></polyline><polyline points="7 6 12 11 17 6"></polyline></svg>',
    collapse: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="17 11 12 6 7 11"></polyline><polyline points="17 18 12 13 7 18"></polyline></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    eyeOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>',
    chevronLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="15 18 9 12 15 6"></polyline></svg>',
    chevronRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    chevronDown: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="6 9 12 15 18 9"></polyline></svg>',
    chevronRightSmall: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    cornerDownRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="15 10 20 15 15 20"></polyline><path d="M4 4v7a4 4 0 0 0 4 4h12"></path></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
    grip: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><circle cx="9" cy="5" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="9" cy="19" r="1"></circle><circle cx="15" cy="5" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="15" cy="19" r="1"></circle></svg>',
    sliders: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>',
    layers: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>',
    list: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tt-notion-icon"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>'
};

// Фирменная иконка плагина: кристалл с галочкой, выходящей через грань.
// Нарисована в сетке 24×24 (как Lucide) и масштабирована под viewBox 0 0 100 100,
// которого требует obsidian.addIcon. stroke-width не задан намеренно: он наследуется
// от темы (--icon-stroke), поэтому толщина совпадает с остальными иконками панели.
const PLUGIN_ICON_ID = 'my-tasks';
const PLUGIN_ICON_SVG = '<g transform="scale(4.1667)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19.23 9.33L20.49 10.59Q21.90 12.00 20.49 13.41L13.41 20.49Q12.00 21.90 10.59 20.49L3.51 13.41Q2.10 12.00 3.51 10.59L10.59 3.51Q12.00 2.10 13.41 3.51L15.98 6.08"/><path d="m8.5 12 2.5 2.5 8.5-8.75"/></g>';

function renderIcon(iconName) {
    return NOTION_ICONS[iconName] || '';
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatDateOffset(daysOffset = 0, baseDateStr = null) {
    let d = new Date();
    if (baseDateStr) {
        const parts = baseDateStr.split('-').map(Number);
        d = new Date(parts[0], parts[1] - 1, parts[2]);
    }
    d.setDate(d.getDate() + daysOffset);
    return formatDate(d);
}

function formatDate(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getDaysDiff(dateStr1, dateStr2) {
    const p1 = dateStr1.split('-').map(Number);
    const p2 = dateStr2.split('-').map(Number);
    const d1 = Date.UTC(p1[0], p1[1] - 1, p1[2]);
    const d2 = Date.UTC(p2[0], p2[1] - 1, p2[2]);
    return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

function addDaysToDateStr(dateStr, days) {
    const parts = dateStr.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    return formatDate(d);
}

class FileSuggest extends obsidian.AbstractInputSuggest {
    constructor(app, inputEl) {
        super(app, inputEl);
        this.inputEl = inputEl;
    }

    getSuggestions(query) {
        const files = this.app.vault.getMarkdownFiles();
        const lowerQuery = query.toLowerCase().trim();
        return files.filter(file => file.path.toLowerCase().includes(lowerQuery));
    }

    renderSuggestion(file, el) {
        el.setText(file.path);
    }

    selectSuggestion(file) {
        this.inputEl.value = file.path;
        this.inputEl.dispatchEvent(new Event('input'));
        this.close();
    }
}

function createParentTaskPicker(containerEl, allTasks, initialProject, initialParentTask, excludePredicate = null) {
    let currentProject = initialProject;
    let selectedParent = initialParentTask || null;

    const wrapper = containerEl.createDiv({ cls: 'tt-parent-picker-container' });
    const inputRow = wrapper.createDiv({ cls: 'tt-parent-input-row' });

    const input = inputRow.createEl('input', {
        type: 'text',
        cls: 'tt-parent-input',
        placeholder: 'Без родителя (корневая задача)'
    });
    if (selectedParent) {
        input.value = selectedParent.text;
    }

    const actions = inputRow.createDiv({ cls: 'tt-parent-actions' });

    const clearBtn = actions.createSpan({ cls: 'tt-parent-btn tt-parent-clear-btn', text: '✕' });
    clearBtn.title = 'Очистить (сделать корневой задачей)';
    clearBtn.style.display = selectedParent ? 'inline-flex' : 'none';

    const toggleBtn = actions.createSpan({ cls: 'tt-parent-btn tt-parent-toggle-btn' });
    toggleBtn.innerHTML = renderIcon('chevronDown');
    toggleBtn.title = 'Показать все задачи проекта';

    const dropdown = wrapper.createDiv({ cls: 'tt-parent-suggestions-list' });
    dropdown.style.display = 'none';

    function getAvailableTasks() {
        return allTasks.filter(t => {
            if (t.project !== currentProject) return false;
            if (t.completed) return false;
            if (excludePredicate && excludePredicate(t)) return false;
            return true;
        });
    }

    function renderDropdown(filterText = '') {
        dropdown.empty();
        const available = getAvailableTasks();
        const normFilter = (filterText || '').trim().toLowerCase();

        // Корневая опция "Без родителя"
        const rootItem = dropdown.createDiv({ cls: 'tt-parent-suggestion-item is-root-option' });
        const iconSpan = rootItem.createSpan({ cls: 'tt-parent-root-icon' });
        iconSpan.innerHTML = renderIcon('cornerDownRight');
        rootItem.createSpan({ text: '— Без родителя (корневая задача) —' });
        if (!selectedParent) rootItem.addClass('is-selected');
        rootItem.onclick = (e) => {
            e.stopPropagation();
            selectTask(null);
        };

        const filtered = available.filter(t => {
            if (!normFilter) return true;
            return t.text.toLowerCase().includes(normFilter);
        });

        if (filtered.length === 0 && normFilter) {
            const emptyEl = dropdown.createDiv({ cls: 'tt-parent-suggestion-empty' });
            emptyEl.setText('Задачи не найдены');
            return;
        }

        filtered.forEach(t => {
            const item = dropdown.createDiv({ cls: 'tt-parent-suggestion-item' });
            if (selectedParent && (selectedParent.lineIndex === t.lineIndex || selectedParent.id === t.id)) {
                item.addClass('is-selected');
            }
            if (t.level > 0) {
                const prefixSpan = item.createSpan({ cls: 'tt-parent-item-prefix' });
                prefixSpan.setText('— '.repeat(t.level));
            }
            const textSpan = item.createSpan({ cls: 'tt-parent-item-text' });
            textSpan.setText(t.text);

            item.onclick = (e) => {
                e.stopPropagation();
                selectTask(t);
            };
        });
    }

    function selectTask(task) {
        selectedParent = task;
        if (task) {
            input.value = task.text;
            clearBtn.style.display = 'inline-flex';
        } else {
            input.value = '';
            clearBtn.style.display = 'none';
        }
        dropdown.style.display = 'none';
    }

    clearBtn.onclick = (e) => {
        e.stopPropagation();
        selectTask(null);
    };

    toggleBtn.onclick = (e) => {
        e.stopPropagation();
        if (dropdown.style.display === 'none') {
            renderDropdown('');
            dropdown.style.display = 'block';
            input.focus();
        } else {
            dropdown.style.display = 'none';
        }
    };

    input.onfocus = () => {
        renderDropdown(input.value);
        dropdown.style.display = 'block';
    };

    input.oninput = () => {
        renderDropdown(input.value);
        dropdown.style.display = 'block';
        if (!input.value.trim()) {
            selectedParent = null;
            clearBtn.style.display = 'none';
        }
    };

    input.onkeydown = (e) => {
        if (e.key === 'Escape') {
            dropdown.style.display = 'none';
        }
    };

    const onDocClick = (e) => {
        if (!wrapper.isConnected) {
            document.removeEventListener('click', onDocClick);
            return;
        }
        if (!wrapper.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    };
    document.addEventListener('click', onDocClick);

    return {
        getSelectedParent: () => selectedParent,
        setSelectedParent: (task) => selectTask(task),
        setProject: (newProject) => {
            currentProject = newProject;
            if (selectedParent && selectedParent.project !== newProject) {
                selectTask(null);
            }
            if (dropdown.style.display !== 'none') {
                renderDropdown(input.value);
            }
        }
    };
}

// Поддерево задачи: индекс первой строки после задачи и всех её подзадач
function findSubtreeEnd(lines, taskLineIndex, indentLen) {
    let end = taskLineIndex + 1;
    while (end < lines.length) {
        const cur = lines[end];
        if (cur.match(/^#{1,6}\s+/)) break;
        const m = cur.match(/^(\s*)-\s*\[([ x/])\]/);
        if (m) {
            if (m[1].length <= indentLen) break;
        } else if (cur.trim().length === 0) {
            let next = end + 1;
            while (next < lines.length && lines[next].trim().length === 0) next++;
            if (next < lines.length) {
                const nm = lines[next].match(/^(\s*)-\s*\[([ x/])\]/);
                if (!nm || nm[1].length <= indentLen || lines[next].match(/^#{1,6}\s+/)) break;
            } else break;
        }
        end++;
    }
    return end;
}

class TaskEngine {
    static async getAllProjects(app, settings) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return ['Общие задачи'];

        const content = await app.vault.read(file);
        const lines = content.split('\n');
        const projects = new Set(['Общие задачи']);

        const projTagRegex = new RegExp(`${escapeRegExp(settings.projectPrefix)}([^\\s]+)`, 'gi');

        lines.forEach(line => {
            const headingMatch = line.match(/^#{1,6}\s+(.*)$/);
            if (headingMatch) {
                const title = headingMatch[1].trim();
                if (title) projects.add(title);
            }

            let match;
            while ((match = projTagRegex.exec(line)) !== null) {
                const projName = match[1].replace(/_/g, ' ').trim();
                if (projName) projects.add(projName);
            }
        });

        return Array.from(projects);
    }

    static async parseMasterFile(app, settings) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return [];

        const content = await app.vault.read(file);
        const lines = content.split('\n');
        const tasks = [];
        let currentHeaderProject = 'Общие задачи';
        let seenHeading = false;
        let fileNeedsUpdate = false;

        const parentStack = [];

        for (let index = 0; index < lines.length; index++) {
            let line = lines[index];

            const headingMatch = line.match(/^#{1,6}\s+(.*)$/);
            if (headingMatch) {
                currentHeaderProject = headingMatch[1].trim();
                seenHeading = true;
                parentStack.length = 0;
                continue;
            }

            const taskMatch = line.match(/^(\s*)-\s*\[([ x/])\]\s*(.*)$/);
            if (taskMatch) {
                const indent = taskMatch[1].length;
                const checkChar = taskMatch[2];
                let rawText = taskMatch[3];

                while (parentStack.length > 0 && parentStack[parentStack.length - 1].indent >= indent) {
                    parentStack.pop();
                }
                const parentTask = parentStack.length > 0 ? parentStack[parentStack.length - 1] : null;

                let status = checkChar === 'x' ? settings.doneStatusId : 'todo';
                if (checkChar === '/') status = 'in_progress';

                const statusRegex = new RegExp(`${escapeRegExp(settings.statusPrefix)}([\\w_-]+)`, 'i');
                const statusMatch = rawText.match(statusRegex);
                if (statusMatch) {
                    status = statusMatch[1];
                    rawText = rawText.replace(statusMatch[0], '');
                }

                let priority = 1;
                const priorityRegex = new RegExp(`${escapeRegExp(settings.priorityPrefix)}([1-5])`, 'i');
                const priorityMatch = rawText.match(priorityRegex);
                if (priorityMatch) {
                    priority = parseInt(priorityMatch[1], 10);
                    rawText = rawText.replace(priorityMatch[0], '');
                }

                // Проект определяется заголовком, под которым стоит задача.
                // Метка @project/ подгоняется под заголовок автоматически.
                let project = currentHeaderProject;
                const projectRegex = new RegExp(`${escapeRegExp(settings.projectPrefix)}([^\\s]+)`, 'i');
                const projectMatch = rawText.match(projectRegex);
                const headerTagValue = currentHeaderProject.replace(/\s+/g, '_');

                if (projectMatch) {
                    rawText = rawText.replace(projectMatch[0], '');
                    if (!seenHeading) {
                        project = projectMatch[1].replace(/_/g, ' ').trim();
                    } else if (projectMatch[1] !== headerTagValue) {
                        lines[index] = lines[index].replace(projectMatch[0], `${settings.projectPrefix}${headerTagValue}`);
                        fileNeedsUpdate = true;
                    }
                } else {
                    const projTag = `${settings.projectPrefix}${headerTagValue}`;
                    lines[index] = `${lines[index]} ${projTag}`;
                    fileNeedsUpdate = true;
                }

                let startDate, dueDate, completionDate;

                const startRegex = new RegExp(`${escapeRegExp(settings.startDatePrefix)}(\\d{4}-\\d{2}-\\d{2})`, 'i');
                const startMatch = rawText.match(startRegex);
                if (startMatch) {
                    startDate = startMatch[1];
                    rawText = rawText.replace(startMatch[0], '');
                }

                const dueRegex = new RegExp(`${escapeRegExp(settings.dueDatePrefix)}(\\d{4}-\\d{2}-\\d{2})`, 'i');
                const dueMatch = rawText.match(dueRegex);
                if (dueMatch) {
                    dueDate = dueMatch[1];
                    rawText = rawText.replace(dueMatch[0], '');
                }

                const compRegex = new RegExp(`${escapeRegExp(settings.completionDatePrefix)}(\\d{4}-\\d{2}-\\d{2})`, 'i');
                const compMatch = rawText.match(compRegex);
                if (compMatch) {
                    completionDate = compMatch[1];
                    rawText = rawText.replace(compMatch[0], '');
                }

                const cleanedText = rawText.trim();

                const taskObj = {
                    id: `task-${index}`,
                    rawLine: lines[index],
                    lineIndex: index,
                    text: cleanedText,
                    completed: checkChar === 'x',
                    status,
                    priority,
                    startDate,
                    dueDate,
                    completionDate,
                    project,
                    indentLevel: indent,
                    level: parentStack.length,
                    parentLineIndex: parentTask ? parentTask.lineIndex : null,
                    parentText: parentTask ? parentTask.text : null,
                    hasChildren: false,
                    childCount: 0
                };

                if (parentTask) {
                    const parentInList = tasks.find(t => t.lineIndex === parentTask.lineIndex);
                    if (parentInList) {
                        parentInList.hasChildren = true;
                        parentInList.childCount = (parentInList.childCount || 0) + 1;
                    }
                }

                tasks.push(taskObj);
                parentStack.push({ indent, lineIndex: index, text: cleanedText });
            }
        }

        if (fileNeedsUpdate) {
            await app.vault.modify(file, lines.join('\n'));
        }

        return tasks;
    }

    static async updateTaskStatus(app, settings, task, newStatus) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return;

        const content = await app.vault.read(file);
        const lines = content.split('\n');

        let line = lines[task.lineIndex];
        if (!line) return;

        const isDone = newStatus === settings.doneStatusId;
        const checkChar = isDone ? 'x' : (newStatus === 'in_progress' ? '/' : ' ');
        line = line.replace(/^((\s*)-\s*\[)(.)(\])/, `$1${checkChar}$4`);

        const statusRegex = new RegExp(`${escapeRegExp(settings.statusPrefix)}[\\w_-]+`, 'i');
        const newTag = `${settings.statusPrefix}${newStatus}`;

        if (statusRegex.test(line)) {
            line = line.replace(statusRegex, newTag);
        } else {
            line = `${line} ${newTag}`;
        }

        const compRegex = new RegExp(`\\s*${escapeRegExp(settings.completionDatePrefix)}\\d{4}-\\d{2}-\\d{2}`, 'gi');
        line = line.replace(compRegex, '');

        if (isDone) {
            const todayStr = formatDateOffset(0);
            line = `${line} ${settings.completionDatePrefix}${todayStr}`;
        }

        lines[task.lineIndex] = line;
        await app.vault.modify(file, lines.join('\n'));
    }

    static async updateMultipleTasksStatus(app, settings, tasks, newStatus) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return;

        const content = await app.vault.read(file);
        const lines = content.split('\n');
        const isDone = newStatus === settings.doneStatusId;

        tasks.forEach(task => {
            let line = lines[task.lineIndex];
            if (!line) return;

            const checkChar = isDone ? 'x' : (newStatus === 'in_progress' ? '/' : ' ');
            line = line.replace(/^((\s*)-\s*\[)(.)(\])/, `$1${checkChar}$4`);

            const statusRegex = new RegExp(`${escapeRegExp(settings.statusPrefix)}[\\w_-]+`, 'i');
            const newTag = `${settings.statusPrefix}${newStatus}`;

            if (statusRegex.test(line)) {
                line = line.replace(statusRegex, newTag);
            } else {
                line = `${line} ${newTag}`;
            }

            const compRegex = new RegExp(`\\s*${escapeRegExp(settings.completionDatePrefix)}\\d{4}-\\d{2}-\\d{2}`, 'gi');
            line = line.replace(compRegex, '');

            if (isDone) {
                const todayStr = formatDateOffset(0);
                line = `${line} ${settings.completionDatePrefix}${todayStr}`;
            }

            lines[task.lineIndex] = line;
        });

        await app.vault.modify(file, lines.join('\n'));
    }

    static async updateTaskPriority(app, settings, task, newPriority) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return;

        const content = await app.vault.read(file);
        const lines = content.split('\n');

        let line = lines[task.lineIndex];
        if (!line) return;

        const priorityRegex = new RegExp(`${escapeRegExp(settings.priorityPrefix)}[1-5]`, 'i');
        const newTag = `${settings.priorityPrefix}${newPriority}`;

        if (priorityRegex.test(line)) {
            line = line.replace(priorityRegex, newTag);
        } else {
            line = `${line} ${newTag}`;
        }

        lines[task.lineIndex] = line;
        await app.vault.modify(file, lines.join('\n'));
    }

    static async updateTaskText(app, settings, task, newText) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return;

        const content = await app.vault.read(file);
        const lines = content.split('\n');

        let line = lines[task.lineIndex];
        if (!line) return;

        lines[task.lineIndex] = line.replace(task.text, newText);
        await app.vault.modify(file, lines.join('\n'));
    }

    static async updateTaskDates(app, settings, task, newStartDate, newDueDate) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return;

        const content = await app.vault.read(file);
        const lines = content.split('\n');

        let line = lines[task.lineIndex];
        if (!line) return;

        const startRegex = new RegExp(`\\s*${escapeRegExp(settings.startDatePrefix)}\\d{4}-\\d{2}-\\d{2}`, 'gi');
        const dueRegex = new RegExp(`\\s*${escapeRegExp(settings.dueDatePrefix)}\\d{4}-\\d{2}-\\d{2}`, 'gi');

        line = line.replace(startRegex, '').replace(dueRegex, '');

        if (newStartDate) {
            line = `${line} ${settings.startDatePrefix}${newStartDate}`;
        }
        if (newDueDate) {
            line = `${line} ${settings.dueDatePrefix}${newDueDate}`;
        }

        lines[task.lineIndex] = line;
        await app.vault.modify(file, lines.join('\n'));
    }

    static async openAndHighlightTask(app, settings, lineIndex) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return;

        const leaf = app.workspace.getLeaf(false);
        await leaf.openFile(file);

        const editor = app.workspace.getActiveViewOfType(obsidian.MarkdownView)?.editor;
        if (editor) {
            editor.setCursor({ line: lineIndex, ch: 0 });
            editor.scrollIntoView({ from: { line: lineIndex, ch: 0 }, to: { line: lineIndex, ch: 0 } }, true);
            editor.setSelection(
                { line: lineIndex, ch: 0 },
                { line: lineIndex, ch: editor.getLine(lineIndex).length }
            );
        }
    }

    static async addProject(app, settings, projectName) {
        let file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) {
            file = await app.vault.create(settings.masterFilePath, '');
        }
        const content = await app.vault.read(file);
        const newContent = `${content.trim()}\n\n### ${projectName}\n`;
        await app.vault.modify(file, newContent);
    }

    static async addTask(app, settings, projectName, taskText, status, priority, startDate, dueDate, parentTask = null) {
        let file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) {
            file = await app.vault.create(settings.masterFilePath, '');
        }

        const content = await app.vault.read(file);
        const lines = content.split('\n');

        const formattedProjTag = `${settings.projectPrefix}${projectName.replace(/\s+/g, '_')}`;
        const statusTag = `${settings.statusPrefix}${status}`;
        const priorityTag = `${settings.priorityPrefix}${priority || 1}`;

        if (parentTask) {
            let parentLineIndex = -1;
            if (parentTask.lineIndex >= 0 && parentTask.lineIndex < lines.length) {
                if (lines[parentTask.lineIndex] === parentTask.rawLine || lines[parentTask.lineIndex].includes(parentTask.text)) {
                    parentLineIndex = parentTask.lineIndex;
                }
            }
            if (parentLineIndex === -1) {
                for (let i = 0; i < lines.length; i++) {
                    if (lines[i].match(/^(\s*)-\s*\[([ x/])\]/) && lines[i].includes(parentTask.text)) {
                        parentLineIndex = i;
                        break;
                    }
                }
            }

            if (parentLineIndex !== -1) {
                const parentMatch = lines[parentLineIndex].match(/^(\s*)-\s*\[([ x/])\]/);
                const parentIndent = parentMatch ? parentMatch[1] : '';
                const childIndent = parentIndent + '    ';
                
                let taskLine = `${childIndent}- [ ] ${taskText} ${statusTag} ${priorityTag} ${formattedProjTag}`;
                if (startDate) taskLine += ` ${settings.startDatePrefix}${startDate}`;
                if (dueDate) taskLine += ` ${settings.dueDatePrefix}${dueDate}`;

                // Вставляем в конец блока подзадач данного родителя
                let insertLineIndex = parentLineIndex + 1;
                const parentIndentLen = parentIndent.length;

                while (insertLineIndex < lines.length) {
                    const curLine = lines[insertLineIndex];
                    if (curLine.match(/^#{1,6}\s+/)) break;
                    const m = curLine.match(/^(\s*)-\s*\[([ x/])\]/);
                    if (m) {
                        if (m[1].length <= parentIndentLen) break;
                    } else if (curLine.trim().length === 0) {
                        let nextNonEmpty = insertLineIndex + 1;
                        while (nextNonEmpty < lines.length && lines[nextNonEmpty].trim().length === 0) nextNonEmpty++;
                        if (nextNonEmpty < lines.length) {
                            const nextM = lines[nextNonEmpty].match(/^(\s*)-\s*\[([ x/])\]/);
                            if (!nextM || nextM[1].length <= parentIndentLen || lines[nextNonEmpty].match(/^#{1,6}\s+/)) break;
                        } else {
                            break;
                        }
                    }
                    insertLineIndex++;
                }

                lines.splice(insertLineIndex, 0, taskLine);
                await app.vault.modify(file, lines.join('\n'));
                return;
            }
        }

        let projectLineIndex = -1;
        for (let i = 0; i < lines.length; i++) {
            const hMatch = lines[i].match(/^#{1,6}\s+(.*)$/);
            if (hMatch && hMatch[1].trim() === projectName) {
                projectLineIndex = i;
                break;
            }
        }

        let taskLine = `- [ ] ${taskText} ${statusTag} ${priorityTag} ${formattedProjTag}`;
        if (startDate) taskLine += ` ${settings.startDatePrefix}${startDate}`;
        if (dueDate) taskLine += ` ${settings.dueDatePrefix}${dueDate}`;

        if (projectLineIndex !== -1) {
            lines.splice(projectLineIndex + 1, 0, taskLine);
        } else {
            lines.push(`\n### ${projectName}`, taskLine);
        }

        await app.vault.modify(file, lines.join('\n'));
    }

    // Перенести задачу (вместе с подзадачами) под заголовок другого проекта
    static async moveTaskToProject(app, settings, task, projectName) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return false;

        const content = await app.vault.read(file);
        const lines = content.split('\n');

        let taskLineIndex = -1;
        if (task.lineIndex >= 0 && task.lineIndex < lines.length && lines[task.lineIndex] === task.rawLine) {
            taskLineIndex = task.lineIndex;
        }
        if (taskLineIndex === -1) {
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].match(/^(\s*)-\s*\[([ x/])\]/) && lines[i].includes(task.text)) {
                    taskLineIndex = i;
                    break;
                }
            }
        }
        if (taskLineIndex === -1) return false;

        const taskMatch = lines[taskLineIndex].match(/^(\s*)-\s*\[([ x/])\]/);
        const indentLen = taskMatch ? taskMatch[1].length : 0;
        const subtreeEnd = findSubtreeEnd(lines, taskLineIndex, indentLen);

        const projectRegex = new RegExp(`${escapeRegExp(settings.projectPrefix)}[^\\s]+`, 'i');
        const newTag = `${settings.projectPrefix}${projectName.replace(/\s+/g, '_')}`;

        const moved = lines.slice(taskLineIndex, subtreeEnd)
            .map(line => {
                const m = line.match(/^(\s*)(.*)$/);
                const newLen = Math.max(0, m[1].length - indentLen);
                let out = ' '.repeat(newLen) + m[2];
                if (out.match(/^\s*-\s*\[([ x/])\]/)) {
                    out = projectRegex.test(out) ? out.replace(projectRegex, newTag) : `${out} ${newTag}`;
                }
                return out;
            });
        // хвостовые пустые строки оставляем на месте
        while (moved.length > 1 && moved[moved.length - 1].trim() === '') moved.pop();

        lines.splice(taskLineIndex, moved.length);

        let headingIdx = -1;
        for (let i = 0; i < lines.length; i++) {
            const h = lines[i].match(/^#{1,6}\s+(.*)$/);
            if (h && h[1].trim() === projectName) { headingIdx = i; break; }
        }

        if (headingIdx === -1) {
            while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
            lines.push('', `### ${projectName}`, ...moved);
        } else {
            // в конец раздела проекта (перед следующим заголовком, без хвостовых пустых строк)
            let insertIdx = headingIdx + 1;
            while (insertIdx < lines.length && !lines[insertIdx].match(/^#{1,6}\s+/)) insertIdx++;
            while (insertIdx > headingIdx + 1 && lines[insertIdx - 1].trim() === '') insertIdx--;
            lines.splice(insertIdx, 0, ...moved);
        }

        await app.vault.modify(file, lines.join('\n'));
        return true;
    }

    static async moveTaskToParent(app, settings, task, newParentTask) {
        const file = app.vault.getAbstractFileByPath(settings.masterFilePath);
        if (!(file instanceof obsidian.TFile)) return false;

        const content = await app.vault.read(file);
        const lines = content.split('\n');

        // Находим строку перемещаемой задачи
        let taskLineIndex = -1;
        if (task.lineIndex >= 0 && task.lineIndex < lines.length) {
            if (lines[task.lineIndex] === task.rawLine || lines[task.lineIndex].includes(task.text)) {
                taskLineIndex = task.lineIndex;
            }
        }
        if (taskLineIndex === -1) {
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].match(/^(\s*)-\s*\[([ x/])\]/) && lines[i].includes(task.text)) {
                    taskLineIndex = i;
                    break;
                }
            }
        }
        if (taskLineIndex === -1) return false;

        const taskMatch = lines[taskLineIndex].match(/^(\s*)-\s*\[([ x/])\]/);
        const currentTaskIndentLen = taskMatch ? taskMatch[1].length : 0;

        // Вычисляем все строки поддерева задачи
        let subtreeEndIndex = taskLineIndex + 1;
        while (subtreeEndIndex < lines.length) {
            const cur = lines[subtreeEndIndex];
            if (cur.match(/^#{1,6}\s+/)) break;
            const m = cur.match(/^(\s*)-\s*\[([ x/])\]/);
            if (m) {
                if (m[1].length <= currentTaskIndentLen) break;
            } else if (cur.trim().length === 0) {
                let nextNonEmpty = subtreeEndIndex + 1;
                while (nextNonEmpty < lines.length && lines[nextNonEmpty].trim().length === 0) nextNonEmpty++;
                if (nextNonEmpty < lines.length) {
                    const nextM = lines[nextNonEmpty].match(/^(\s*)-\s*\[([ x/])\]/);
                    if (!nextM || nextM[1].length <= currentTaskIndentLen || lines[nextNonEmpty].match(/^#{1,6}\s+/)) break;
                } else break;
            }
            subtreeEndIndex++;
        }

        const subtreeLines = lines.slice(taskLineIndex, subtreeEndIndex);

        // Рассчитываем целевой отступ
        let targetTaskIndentLen = 0;
        if (newParentTask) {
            let parentLineIndex = -1;
            if (newParentTask.lineIndex >= 0 && newParentTask.lineIndex < lines.length) {
                if (lines[newParentTask.lineIndex] === newParentTask.rawLine || lines[newParentTask.lineIndex].includes(newParentTask.text)) {
                    parentLineIndex = newParentTask.lineIndex;
                }
            }
            if (parentLineIndex === -1) {
                for (let i = 0; i < lines.length; i++) {
                    if (lines[i].match(/^(\s*)-\s*\[([ x/])\]/) && lines[i].includes(newParentTask.text)) {
                        parentLineIndex = i;
                        break;
                    }
                }
            }
            if (parentLineIndex === -1) return false;
            // Проверка: целевой родитель не должен быть внутри перемещаемого поддерева
            if (parentLineIndex >= taskLineIndex && parentLineIndex < subtreeEndIndex) {
                return false;
            }
            const pMatch = lines[parentLineIndex].match(/^(\s*)-\s*\[([ x/])\]/);
            const pIndentLen = pMatch ? pMatch[1].length : 0;
            targetTaskIndentLen = pIndentLen + 4;
        }

        const indentDelta = targetTaskIndentLen - currentTaskIndentLen;

        const adjustedSubtreeLines = subtreeLines.map(line => {
            const m = line.match(/^(\s*)(.*)$/);
            if (!m) return line;
            const newLen = Math.max(0, m[1].length + indentDelta);
            return ' '.repeat(newLen) + m[2];
        });

        // Удаляем поддерево из исходной позиции
        lines.splice(taskLineIndex, subtreeLines.length);

        if (newParentTask) {
            // Ищем нового родителя в обновленном массиве строк
            let parentLineIndex = -1;
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].match(/^(\s*)-\s*\[([ x/])\]/) && (lines[i] === newParentTask.rawLine || lines[i].includes(newParentTask.text))) {
                    parentLineIndex = i;
                    break;
                }
            }
            if (parentLineIndex === -1) return false;

            const pMatch = lines[parentLineIndex].match(/^(\s*)-\s*\[([ x/])\]/);
            const pIndentLen = pMatch ? pMatch[1].length : 0;

            let insertIdx = parentLineIndex + 1;
            while (insertIdx < lines.length) {
                const cur = lines[insertIdx];
                if (cur.match(/^#{1,6}\s+/)) break;
                const m = cur.match(/^(\s*)-\s*\[([ x/])\]/);
                if (m && m[1].length <= pIndentLen) break;
                if (cur.trim().length === 0) {
                    let nextNonEmpty = insertIdx + 1;
                    while (nextNonEmpty < lines.length && lines[nextNonEmpty].trim().length === 0) nextNonEmpty++;
                    if (nextNonEmpty < lines.length) {
                        const nextM = lines[nextNonEmpty].match(/^(\s*)-\s*\[([ x/])\]/);
                        if (!nextM || nextM[1].length <= pIndentLen || lines[nextNonEmpty].match(/^#{1,6}\s+/)) break;
                    } else break;
                }
                insertIdx++;
            }
            lines.splice(insertIdx, 0, ...adjustedSubtreeLines);
        } else {
            // Корневой уровень внутри проекта
            const projectName = task.project || 'Общие задачи';
            let projectLineIndex = -1;
            for (let i = 0; i < lines.length; i++) {
                const hMatch = lines[i].match(/^#{1,6}\s+(.*)$/);
                if (hMatch && hMatch[1].trim() === projectName) {
                    projectLineIndex = i;
                    break;
                }
            }
            if (projectLineIndex !== -1) {
                lines.splice(projectLineIndex + 1, 0, ...adjustedSubtreeLines);
            } else {
                lines.push(`\n### ${projectName}`, ...adjustedSubtreeLines);
            }
        }

        await app.vault.modify(file, lines.join('\n'));
        return true;
    }
}

class TaskTrackerView extends obsidian.ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.currentMode = 'kanban';
        this.selectedProjectFilter = 'ALL';
        this.treeStatusPosition = 'end';
        this.collapsedTasks = new Set();
        this.tasks = [];
        this.allProjects = [];
        this.calendarYear = new Date().getFullYear();
        this.calendarMonth = new Date().getMonth();
        this.draggedColumnIndex = null;
    }

    getViewType() { return 'custom-task-tracker-view'; }
    getDisplayText() { return 'My Tasks'; }
    getIcon() { return PLUGIN_ICON_ID; }

    getHiddenLevelsForCurrentProject() {
        if (!this.plugin.settings.projectHiddenLevels) {
            this.plugin.settings.projectHiddenLevels = {};
        }
        const key = this.selectedProjectFilter;
        if (this.plugin.settings.projectHiddenLevels[key] !== undefined) {
            return this.plugin.settings.projectHiddenLevels[key];
        }
        return this.plugin.settings.defaultHiddenLevels || [];
    }

    async saveHiddenLevelsForCurrentProject(levels) {
        if (!this.plugin.settings.projectHiddenLevels) {
            this.plugin.settings.projectHiddenLevels = {};
        }
        this.plugin.settings.projectHiddenLevels[this.selectedProjectFilter] = levels;
        await this.plugin.saveSettings();
    }

    isTaskLevelHidden(task, tasksMap, hiddenLevels) {
        if (!hiddenLevels || hiddenLevels.length === 0) return false;
        if (hiddenLevels.includes(task.level)) return true;
        let currentParentIndex = task.parentLineIndex;
        while (currentParentIndex !== null && currentParentIndex !== undefined) {
            const parent = tasksMap.get(currentParentIndex);
            if (!parent) break;
            if (hiddenLevels.includes(parent.level)) return true;
            currentParentIndex = parent.parentLineIndex;
        }
        return false;
    }

    updateLevelsButtonLabel(btnLevels) {
        if (!btnLevels) return;
        const hiddenLevels = this.getHiddenLevelsForCurrentProject();
        const projName = this.selectedProjectFilter === 'ALL' ? '«Все проекты»' : `«${this.selectedProjectFilter}»`;
        btnLevels.className = `tt-action-btn tt-icon-btn tt-levels-btn ${hiddenLevels.length > 0 ? 'is-active' : ''}`;
        
        const tooltipText = `Скрытие уровней сабтасков: задачи выбранного уровня будут скрыты только для проекта ${projName}`;
        btnLevels.title = tooltipText;
        btnLevels.setAttribute('aria-label', tooltipText);

        const levelsLabel = hiddenLevels.length > 0
            ? `Скрыты: ${hiddenLevels.map(l => `Ур.${l}`).join(', ')}`
            : 'Уровни сабтасков';
        btnLevels.innerHTML = `${renderIcon('layers')} <span>${levelsLabel}</span>`;
    }

    renderViewContent() {
        const mainContent = this.containerEl.querySelector('.task-tracker-view-content');
        if (mainContent) {
            mainContent.empty();
            if (this.currentMode === 'kanban') this.renderKanban(mainContent);
            else if (this.currentMode === 'tree') this.renderTree(mainContent);
            else if (this.currentMode === 'calendar') this.renderCalendar(mainContent);
        } else {
            this.renderUI();
        }
    }

    closeLevelsPopup() {
        if (this.activeLevelsPopup) {
            this.activeLevelsPopup.remove();
            this.activeLevelsPopup = null;
        }
        if (this.levelsDocClickHandler) {
            document.removeEventListener('click', this.levelsDocClickHandler);
            this.levelsDocClickHandler = null;
        }
        if (this.levelsKeyHandler) {
            document.removeEventListener('keydown', this.levelsKeyHandler);
            this.levelsKeyHandler = null;
        }
        if (this.levelsResizeHandler) {
            window.removeEventListener('resize', this.levelsResizeHandler);
            this.levelsResizeHandler = null;
        }
    }

    openLevelsPopup(buttonEl) {
        if (this.activeLevelsPopup) {
            this.closeLevelsPopup();
            return;
        }

        const popupEl = document.createElement('div');
        popupEl.className = 'tt-levels-popup';
        this.activeLevelsPopup = popupEl;

        // Prevent click and mousedown inside popup from bubbling to document (prevents unexpected closing)
        popupEl.addEventListener('click', (e) => e.stopPropagation());
        popupEl.addEventListener('mousedown', (e) => e.stopPropagation());

        const rect = buttonEl.getBoundingClientRect();
        popupEl.style.top = `${rect.bottom + 6}px`;
        popupEl.style.left = `${Math.max(10, Math.min(window.innerWidth - 350, rect.left - 40))}px`;

        const headerEl = popupEl.createDiv({ cls: 'tt-levels-popup-header' });
        const titleRow = headerEl.createDiv({ cls: 'tt-levels-popup-title' });
        titleRow.innerHTML = `${renderIcon('layers')} <span>Видимость уровней сабтасков</span>`;
        
        const projName = this.selectedProjectFilter === 'ALL' ? '«Все проекты»' : `«${this.selectedProjectFilter}»`;
        const hintEl = headerEl.createDiv({ cls: 'tt-levels-popup-hint' });
        hintEl.innerHTML = `Задачи выбранного уровня будут скрыты только для проекта <strong>${projName}</strong>`;

        const treeEl = popupEl.createDiv({ cls: 'tt-levels-tree' });

        // Root task (always visible)
        const rootRow = treeEl.createDiv({ cls: 'tt-level-row is-root' });
        rootRow.title = 'Родительские задачи отображаются всегда';
        const rootIcon = rootRow.createSpan({ cls: 'tt-level-icon' });
        rootIcon.innerHTML = renderIcon('eye');
        const rootLabel = rootRow.createSpan({ cls: 'tt-level-label' });
        rootLabel.innerHTML = '<span class="tt-level-text">Родительская задача</span>';
        rootRow.createSpan({ cls: 'tt-level-badge is-visible', text: 'Всегда видна' });

        // Calculate max nesting level (minimum 3 levels, dynamically expands if more exist)
        const projectTasks = this.getFilteredTasks();
        const storedHidden = this.getHiddenLevelsForCurrentProject();
        const highestStored = storedHidden.length > 0 ? Math.max(...storedHidden) : 0;
        const tasksMaxLevel = projectTasks.reduce((max, t) => Math.max(max, t.level || 0), 0);
        const maxLevel = Math.max(3, highestStored, tasksMaxLevel);

        const rowEntries = [];

        for (let lvl = 1; lvl <= maxLevel; lvl++) {
            const row = treeEl.createDiv({ cls: 'tt-level-row' });
            row.style.paddingLeft = `${12 + (lvl * 16)}px`;

            const iconSpan = row.createSpan({ cls: 'tt-level-icon' });
            const labelSpan = row.createSpan({ cls: 'tt-level-label' });
            labelSpan.innerHTML = `<span class="tt-level-text">- скрыть подзадачу</span> <span class="tt-level-subtle">(${lvl} ур.)</span>`;
            const badgeSpan = row.createSpan({ cls: 'tt-level-badge' });

            const updateRowUI = () => {
                const isHidden = this.getHiddenLevelsForCurrentProject().includes(lvl);
                row.classList.toggle('is-hidden', isHidden);
                iconSpan.innerHTML = renderIcon(isHidden ? 'eyeOff' : 'eye');
                badgeSpan.className = `tt-level-badge ${isHidden ? 'is-hidden' : 'is-visible'}`;
                badgeSpan.setText(isHidden ? 'Скрыта' : 'Видна');
                row.title = isHidden 
                    ? `Нажмите, чтобы показать подзадачи ${lvl}-го уровня` 
                    : `Нажмите, чтобы скрыть подзадачи ${lvl}-го уровня`;
            };

            row.onclick = async (e) => {
                e.stopPropagation();
                let currentHidden = [...this.getHiddenLevelsForCurrentProject()];
                if (currentHidden.includes(lvl)) {
                    currentHidden = currentHidden.filter(l => l !== lvl);
                } else {
                    currentHidden.push(lvl);
                    currentHidden.sort((a, b) => a - b);
                }
                await this.saveHiddenLevelsForCurrentProject(currentHidden);
                rowEntries.forEach(entry => entry.updateRowUI());
                this.updateLevelsButtonLabel(buttonEl);
                this.renderViewContent();
            };

            updateRowUI();
            rowEntries.push({ lvl, row, updateRowUI });
        }

        const actionsRow = popupEl.createDiv({ cls: 'tt-levels-popup-actions' });
        const btnShowAll = actionsRow.createEl('button', { cls: 'tt-levels-action-btn' });
        btnShowAll.innerHTML = `${renderIcon('eye')} <span>Показать все</span>`;
        btnShowAll.title = 'Сделать видимыми все уровни сабтасков для этого проекта';
        btnShowAll.onclick = async (e) => {
            e.stopPropagation();
            await this.saveHiddenLevelsForCurrentProject([]);
            rowEntries.forEach(entry => entry.updateRowUI());
            this.updateLevelsButtonLabel(buttonEl);
            this.renderViewContent();
        };

        const btnHideAll = actionsRow.createEl('button', { cls: 'tt-levels-action-btn' });
        btnHideAll.innerHTML = `${renderIcon('eyeOff')} <span>Скрыть сабтаски</span>`;
        btnHideAll.title = 'Скрыть все уровни сабтасков для этого проекта';
        btnHideAll.onclick = async (e) => {
            e.stopPropagation();
            const allSubLevels = [];
            for (let l = 1; l <= maxLevel; l++) allSubLevels.push(l);
            await this.saveHiddenLevelsForCurrentProject(allSubLevels);
            rowEntries.forEach(entry => entry.updateRowUI());
            this.updateLevelsButtonLabel(buttonEl);
            this.renderViewContent();
        };

        document.body.appendChild(popupEl);

        this.levelsDocClickHandler = (e) => {
            if (!this.activeLevelsPopup) return;
            const path = e.composedPath ? e.composedPath() : [];
            if (path.includes(popupEl) || path.includes(buttonEl)) return;
            if (popupEl.contains(e.target) || buttonEl.contains(e.target)) return;
            this.closeLevelsPopup();
        };
        this.levelsKeyHandler = (e) => {
            if (e.key === 'Escape') {
                this.closeLevelsPopup();
            }
        };
        this.levelsResizeHandler = () => {
            this.closeLevelsPopup();
        };

        setTimeout(() => {
            document.addEventListener('click', this.levelsDocClickHandler);
            document.addEventListener('keydown', this.levelsKeyHandler);
            window.addEventListener('resize', this.levelsResizeHandler);
        }, 0);
    }

    async onClose() {
        this.closeLevelsPopup();
    }

    async onOpen() {
        this.registerEvent(
            this.app.vault.on('modify', async (file) => {
                if (file.path === this.plugin.settings.masterFilePath) {
                    await this.refresh();
                }
            })
        );
        await this.refresh();
    }

    async refresh() {
        this.tasks = await TaskEngine.parseMasterFile(this.app, this.plugin.settings);
        this.allProjects = await TaskEngine.getAllProjects(this.app, this.plugin.settings);
        await this.cleanupTemporaryStatuses();
        this.renderUI();
    }

    async cleanupTemporaryStatuses() {
        let changed = false;
        const remainingStatuses = [];

        for (const st of this.plugin.settings.statuses) {
            if (st.isTemporary) {
                const tasksInStatus = this.tasks.filter(t => t.status === st.id);
                if (tasksInStatus.length === 0) {
                    changed = true;
                    continue; // Удаляем пустой временный статус
                }
            }
            remainingStatuses.push(st);
        }

        if (changed) {
            this.plugin.settings.statuses = remainingStatuses;
            await this.plugin.saveSettings();
        }
    }

    getFilteredTasks() {
        if (this.selectedProjectFilter === 'ALL') return this.tasks;
        return this.tasks.filter(t => t.project === this.selectedProjectFilter);
    }

    getTasksMap() {
        const map = new Map();
        this.tasks.forEach(t => map.set(t.lineIndex, t));
        return map;
    }

    isTaskCollapsed(task, tasksMap) {
        let currentParentIndex = task.parentLineIndex;
        while (currentParentIndex !== null && currentParentIndex !== undefined) {
            if (this.collapsedTasks.has(currentParentIndex)) {
                return true;
            }
            const parentTask = tasksMap.get(currentParentIndex);
            if (!parentTask) break;
            currentParentIndex = parentTask.parentLineIndex;
        }
        return false;
    }

    openTaskContextMenu(event, task) {
        event.preventDefault();
        event.stopPropagation();

        const menu = new obsidian.Menu();

        menu.addItem(item => {
            item.setTitle('Статус').setIcon('check-square');
            const subMenu = item.setSubmenu();
            this.plugin.settings.statuses.forEach(st => {
                subMenu.addItem(sub => {
                    sub.setTitle(st.label)
                        .setChecked(task.status === st.id)
                        .onClick(async () => {
                            await TaskEngine.updateTaskStatus(this.app, this.plugin.settings, task, st.id);
                            await this.refresh();
                        });
                });
            });
            subMenu.addSeparator();
            subMenu.addItem(sub => {
                sub.setTitle('+ Добавить новый статус...')
                    .setIcon('plus')
                    .onClick(() => {
                        new EditStatusModal(this.app, this.plugin, null, () => this.refresh()).open();
                    });
            });
            subMenu.addItem(sub => {
                sub.setTitle('Управление статусами...')
                    .setIcon('sliders')
                    .onClick(() => {
                        new ManageStatusesModal(this.app, this.plugin, () => this.refresh()).open();
                    });
            });
        });

        menu.addItem(item => {
            item.setTitle('Приоритет').setIcon('flag');
            const subMenu = item.setSubmenu();
            [1, 2, 3, 4, 5].forEach(p => {
                const pInfo = PRIORITY_LABELS[p];
                subMenu.addItem(sub => {
                    sub.setTitle(pInfo.label)
                        .setChecked(task.priority === p)
                        .onClick(async () => {
                            await TaskEngine.updateTaskPriority(this.app, this.plugin.settings, task, p);
                            await this.refresh();
                        });
                });
            });
        });

        menu.addSeparator();

        menu.addItem(item => {
            item.setTitle('Сдвинуть дедлайн').setIcon('calendar-plus');
            const subMenu = item.setSubmenu();
            const baseDue = task.dueDate || formatDateOffset(0);

            subMenu.addItem(sub => {
                sub.setTitle('+1 день').onClick(async () => {
                    const newDue = addDaysToDateStr(baseDue, 1);
                    await TaskEngine.updateTaskDates(this.app, this.plugin.settings, task, task.startDate, newDue);
                    await this.refresh();
                });
            });

            subMenu.addItem(sub => {
                sub.setTitle('+2 дня').onClick(async () => {
                    const newDue = addDaysToDateStr(baseDue, 2);
                    await TaskEngine.updateTaskDates(this.app, this.plugin.settings, task, task.startDate, newDue);
                    await this.refresh();
                });
            });

            subMenu.addItem(sub => {
                sub.setTitle('+1 неделя').onClick(async () => {
                    const newDue = addDaysToDateStr(baseDue, 7);
                    await TaskEngine.updateTaskDates(this.app, this.plugin.settings, task, task.startDate, newDue);
                    await this.refresh();
                });
            });
        });

        menu.addItem(item => {
            item.setTitle('Изменить даты...').setIcon('calendar')
                .onClick(() => {
                    new EditDatesModal(this.app, this.plugin, task, () => this.refresh()).open();
                });
        });

        menu.addSeparator();

        menu.addItem(item => {
            item.setTitle('Добавить подзадачу').setIcon('list-plus')
                .onClick(() => {
                    this.collapsedTasks.delete(task.lineIndex);
                    new AddTaskModal(this.app, this.plugin, () => this.refresh(), {
                        initialProject: task.project,
                        initialParentTask: task
                    }).open();
                });
        });

        // Перенос в другой проект
        menu.addItem(item => {
            item.setTitle('Перенести в проект').setIcon('folder-input');
            const subMenu = item.setSubmenu();
            (this.allProjects || []).forEach(proj => {
                subMenu.addItem(sub => {
                    sub.setTitle(proj)
                        .setChecked(task.project === proj)
                        .onClick(async () => {
                            if (task.project === proj) return;
                            const ok = await TaskEngine.moveTaskToProject(this.app, this.plugin.settings, task, proj);
                            if (!ok) new obsidian.Notice('Не удалось найти задачу в файле');
                            await this.refresh();
                        });
                });
            });
        });

        menu.addItem(item => {
            item.setTitle('Сменить родителя...').setIcon('git-branch')
                .onClick(() => {
                    new ChangeTaskParentModal(this.app, this.plugin, task, () => this.refresh()).open();
                });
        });

        menu.addSeparator();

        menu.addItem(item => {
            item.setTitle('Переименовать').setIcon('edit')
                .onClick(() => {
                    new EditTaskTextModal(this.app, this.plugin, task, () => this.refresh()).open();
                });
        });

        menu.addItem(item => {
            item.setTitle('Перейти к файлу').setIcon('file-text')
                .onClick(() => {
                    TaskEngine.openAndHighlightTask(this.app, this.plugin.settings, task.lineIndex);
                });
        });

        menu.showAtPosition({ x: event.clientX, y: event.clientY });
    }

    renderUI() {
        this.closeLevelsPopup();
        const container = this.containerEl.children[1];
        container.empty();
        container.addClass('task-tracker-container');

        const header = container.createDiv({ cls: 'task-tracker-header' });
        const titleEl = header.createEl('h3');
        obsidian.setIcon(titleEl.createSpan({ cls: 'tt-notion-icon tt-title-icon' }), PLUGIN_ICON_ID);
        titleEl.createSpan({ text: 'My Tasks' });

        const controls = header.createDiv({ cls: 'task-tracker-controls' });

        const projDropdown = controls.createDiv({ cls: 'tt-project-filter-dropdown' });
        const currentProjectName = this.selectedProjectFilter === 'ALL'
            ? `${renderIcon('folder')} Все проекты`
            : `${renderIcon('folder')} ${this.selectedProjectFilter}`;
        
        projDropdown.createSpan().innerHTML = currentProjectName;
        projDropdown.createSpan({ text: '▼', cls: 'tt-dropdown-arrow' });

        projDropdown.onclick = (e) => {
            const menu = new obsidian.Menu();
            menu.addItem(item => {
                item.setTitle('Все проекты')
                    .setIcon('folder')
                    .setChecked(this.selectedProjectFilter === 'ALL')
                    .onClick(() => {
                        this.selectedProjectFilter = 'ALL';
                        this.renderUI();
                    });
            });
            menu.addSeparator();
            this.allProjects.forEach(p => {
                menu.addItem(item => {
                    item.setTitle(p)
                        .setIcon('folder')
                        .setChecked(this.selectedProjectFilter === p)
                        .onClick(() => {
                            this.selectedProjectFilter = p;
                            this.renderUI();
                        });
                });
            });
            menu.showAtPosition({ x: e.clientX, y: e.clientY });
        };

        const viewSwitcher = controls.createDiv({ cls: 'tt-view-switcher' });
        const createViewTab = (mode, label, iconKey) => {
            const tab = viewSwitcher.createEl('button', { 
                cls: `tt-view-tab ${this.currentMode === mode ? 'is-active' : ''}`
            });
            tab.innerHTML = `${renderIcon(iconKey)} <span>${label}</span>`;
            tab.onclick = () => {
                this.currentMode = mode;
                this.renderUI();
            };
        };
        createViewTab('tree', 'Древо', 'tree');
        createViewTab('kanban', 'Канбан', 'kanban');
        createViewTab('calendar', 'Календарь', 'calendar');

        const subtaskControls = controls.createDiv({ cls: 'tt-subtask-controls' });

        const btnExpandAll = subtaskControls.createEl('button', {
            cls: 'tt-icon-btn',
            title: 'Развернуть все подзадачи'
        });
        btnExpandAll.innerHTML = `${renderIcon('expand')} <span>Развернуть все</span>`;
        btnExpandAll.onclick = () => {
            this.collapsedTasks.clear();
            this.renderUI();
        };

        const btnCollapseAll = subtaskControls.createEl('button', {
            cls: 'tt-icon-btn',
            title: 'Свернуть все подзадачи'
        });
        btnCollapseAll.innerHTML = `${renderIcon('collapse')} <span>Свернуть все</span>`;
        btnCollapseAll.onclick = () => {
            this.tasks.forEach(t => {
                if (t.hasChildren) this.collapsedTasks.add(t.lineIndex);
            });
            this.renderUI();
        };

        const btnLevels = controls.createEl('button', {
            cls: 'tt-action-btn tt-icon-btn tt-levels-btn'
        });
        this.updateLevelsButtonLabel(btnLevels);

        btnLevels.onclick = (e) => {
            e.stopPropagation();
            this.openLevelsPopup(btnLevels);
        };

        const btnManageStatuses = controls.createEl('button', { cls: 'tt-action-btn', title: 'Управление статусами' });
        btnManageStatuses.innerHTML = `${renderIcon('sliders')} <span>Статусы</span>`;
        btnManageStatuses.onclick = () => new ManageStatusesModal(this.app, this.plugin, () => this.refresh()).open();

        const btnAdd = controls.createEl('button', { cls: 'mod-cta tt-action-btn' });
        btnAdd.innerHTML = `${renderIcon('plus')} <span>Задача</span>`;

        const btnAddProj = controls.createEl('button', { cls: 'tt-action-btn' });
        btnAddProj.innerHTML = `${renderIcon('plus')} <span>Проект</span>`;

        btnAdd.onclick = () => new AddTaskModal(this.app, this.plugin, () => this.refresh(), {
            initialProject: this.selectedProjectFilter !== 'ALL' ? this.selectedProjectFilter : null
        }).open();
        btnAddProj.onclick = () => new AddProjectModal(this.app, this.plugin, () => this.refresh()).open();

        const mainContent = container.createDiv({ cls: 'task-tracker-view-content' });

        if (this.currentMode === 'kanban') this.renderKanban(mainContent);
        else if (this.currentMode === 'tree') this.renderTree(mainContent);
        else if (this.currentMode === 'calendar') this.renderCalendar(mainContent);
    }

    renderKanban(parent) {
        const board = parent.createDiv({ cls: 'tt-kanban-board' });
        const filteredTasks = this.getFilteredTasks();
        const tasksMap = this.getTasksMap();
        const hiddenLevels = this.getHiddenLevelsForCurrentProject();

        this.plugin.settings.statuses.forEach((status, idx) => {
            const col = board.createDiv({ cls: 'tt-kanban-column' });
            col.setAttribute('draggable', 'true');

            col.addEventListener('dragstart', (e) => {
                if (e.target !== col) return;
                this.draggedColumnIndex = idx;
                col.addClass('tt-column-is-dragging');
                e.dataTransfer.setData('text/kanban-column', idx.toString());
            });

            col.addEventListener('dragend', () => {
                col.removeClass('tt-column-is-dragging');
                this.draggedColumnIndex = null;
            });

            const colHeader = col.createDiv({ cls: 'tt-kanban-column-header' });
            colHeader.style.borderBottomColor = status.color;

            const headerTitleRow = colHeader.createDiv({ cls: 'tt-kanban-header-title-row' });
            
            const dragGrip = headerTitleRow.createSpan({ cls: 'tt-drag-handle tt-column-drag-handle', title: 'Перетащите колонку' });
            dragGrip.innerHTML = renderIcon('grip');

            headerTitleRow.createSpan({ text: status.label, cls: 'tt-kanban-title-text' });

            if (status.isTemporary) {
                const tempBadge = headerTitleRow.createSpan({ cls: 'tt-temp-status-badge', text: 'Временный' });
                tempBadge.title = 'Этот статус удалится автоматически, когда в нем не останется задач';
            } else if (status.id === this.plugin.settings.doneStatusId) {
                const doneBadge = headerTitleRow.createSpan({ cls: 'tt-done-status-badge', text: 'Done' });
                doneBadge.title = 'Этот статус отмечен как завершающий';
            }

            const headerActions = headerTitleRow.createDiv({ cls: 'tt-kanban-header-actions' });

            const editBtn = headerActions.createEl('button', { cls: 'tt-icon-btn tt-header-action-btn', title: 'Редактировать статус' });
            editBtn.innerHTML = renderIcon('sliders');
            editBtn.onclick = (e) => {
                e.stopPropagation();
                new EditStatusModal(this.app, this.plugin, status, () => this.refresh()).open();
            };

            // Не позволяем удалять временный статус вручную
            if (!status.isTemporary && this.plugin.settings.statuses.length > 1) {
                const delBtn = headerActions.createEl('button', { cls: 'tt-icon-btn tt-header-action-btn', title: 'Удалить статус' });
                delBtn.innerHTML = renderIcon('trash');
                delBtn.onclick = (e) => {
                    e.stopPropagation();
                    new DeleteStatusConfirmModal(this.app, this.plugin, status, () => this.refresh()).open();
                };
            }

            col.addEventListener('dragover', (e) => {
                e.preventDefault();
                if (this.draggedColumnIndex !== null && this.draggedColumnIndex !== idx) {
                    col.addClass('tt-column-drag-over');
                } else {
                    col.addClass('tt-drag-over');
                }
            });

            col.addEventListener('dragleave', () => {
                col.removeClass('tt-drag-over');
                col.removeClass('tt-column-drag-over');
            });

            col.addEventListener('drop', async (e) => {
                e.preventDefault();
                col.removeClass('tt-drag-over');
                col.removeClass('tt-column-drag-over');

                const columnDragData = e.dataTransfer.getData('text/kanban-column');
                if (columnDragData !== "" && this.draggedColumnIndex !== null) {
                    const fromIndex = parseInt(columnDragData, 10);
                    if (fromIndex !== idx) {
                        const movedCol = this.plugin.settings.statuses.splice(fromIndex, 1)[0];
                        this.plugin.settings.statuses.splice(idx, 0, movedCol);
                        await this.plugin.saveSettings();
                        await this.refresh();
                    }
                    this.draggedColumnIndex = null;
                    return;
                }

                const rawData = e.dataTransfer.getData('text/plain');
                if (rawData) {
                    try {
                        const data = JSON.parse(rawData);
                        if (data.lineIndex !== undefined) {
                            const task = this.tasks.find(t => t.lineIndex === data.lineIndex);
                            if (task && task.status !== status.id) {
                                await TaskEngine.updateTaskStatus(this.app, this.plugin.settings, task, status.id);
                                await this.refresh();
                            }
                        }
                    } catch (err) {}
                }
            });

            const colTasks = filteredTasks.filter(t => {
                if (t.status !== status.id) return false;
                if (this.isTaskLevelHidden(t, tasksMap, hiddenLevels)) return false;
                if (this.isTaskCollapsed(t, tasksMap)) return false;
                return true;
            });

            colTasks.forEach(task => {
                const isSubtask = task.indentLevel > 0 || task.parentText;
                const card = col.createDiv({ cls: `tt-kanban-card ${isSubtask ? 'tt-subtask-card' : ''}` });
                card.setAttribute('draggable', 'true');

                card.addEventListener('dragstart', (e) => {
                    e.stopPropagation();
                    e.dataTransfer.setData('text/plain', JSON.stringify({ lineIndex: task.lineIndex }));
                    card.style.opacity = '0.4';
                });

                card.addEventListener('dragend', () => {
                    card.style.opacity = '1';
                });

                card.onclick = (e) => {
                    if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON' && !e.target.closest('.tt-collapse-toggle')) {
                        TaskEngine.openAndHighlightTask(this.app, this.plugin.settings, task.lineIndex);
                    }
                };

                card.oncontextmenu = (e) => this.openTaskContextMenu(e, task);

                const topMeta = card.createDiv({ cls: 'tt-card-top-meta' });
                topMeta.createDiv({ cls: 'tt-card-project' }).innerHTML = `${renderIcon('folder')} ${task.project}`;

                const pInfo = PRIORITY_LABELS[task.priority || 1];
                const pBadge = topMeta.createSpan({ text: pInfo.badge, cls: `tt-priority-badge ${pInfo.class}` });
                pBadge.title = pInfo.label;

                if (task.parentText) {
                    card.createDiv({ cls: 'tt-subtask-indicator', text: `↳ ${task.parentText}` });
                }

                const titleRow = card.createDiv({ cls: 'tt-card-title-row' });

                if (task.hasChildren) {
                    const isCollapsed = this.collapsedTasks.has(task.lineIndex);
                    const toggleBtn = titleRow.createSpan({ cls: 'tt-collapse-toggle' });
                    toggleBtn.innerHTML = renderIcon(isCollapsed ? 'chevronRightSmall' : 'chevronDown');
                    toggleBtn.title = isCollapsed ? 'Развернуть подзадачи' : 'Свернуть подзадачи';
                    toggleBtn.onclick = (e) => {
                        e.stopPropagation();
                        if (isCollapsed) {
                            this.collapsedTasks.delete(task.lineIndex);
                        } else {
                            this.collapsedTasks.add(task.lineIndex);
                        }
                        this.renderUI();
                    };
                    if (task.childCount) {
                        const badge = titleRow.createSpan({ cls: 'tt-subtask-count', text: `${task.childCount}` });
                        badge.title = `Подзадач: ${task.childCount}`;
                    }
                }

                titleRow.createSpan({ text: task.text, cls: 'tt-card-title-text' });

                const datesDiv = card.createDiv({ cls: 'tt-card-dates' });
                if (task.startDate) datesDiv.createDiv({ cls: 'tt-date-tag' }).innerHTML = `${renderIcon('start')} ${task.startDate}`;
                if (task.dueDate) datesDiv.createDiv({ cls: 'tt-date-tag' }).innerHTML = `${renderIcon('calendar')} ${task.dueDate}`;
                if (task.completionDate) datesDiv.createDiv({ cls: 'tt-date-tag' }).innerHTML = `${renderIcon('check')} ${task.completionDate}`;
            });
        });

        const addCol = board.createDiv({ cls: 'tt-kanban-column tt-add-status-column' });
        const addBtn = addCol.createEl('button', { cls: 'tt-add-status-column-btn' });
        addBtn.innerHTML = `${renderIcon('plus')} <span>Добавить статус</span>`;
        addBtn.onclick = () => new EditStatusModal(this.app, this.plugin, null, () => this.refresh()).open();
    }

    renderTree(parent) {
        const toolbar = parent.createDiv({ cls: 'tt-tree-toolbar' });
        const toggleBtn = toolbar.createEl('button', { cls: 'tt-icon-btn' });
        toggleBtn.innerHTML = `${renderIcon('sliders')} <span>Статус: ${this.treeStatusPosition === 'end' ? 'В конце строки' : 'Рядом с текстом'}</span>`;
        toggleBtn.onclick = () => {
            this.treeStatusPosition = this.treeStatusPosition === 'end' ? 'inline' : 'end';
            this.renderUI();
        };

        const addStatusBtn = toolbar.createEl('button', { cls: 'tt-icon-btn' });
        addStatusBtn.innerHTML = `${renderIcon('plus')} <span>Новый статус</span>`;
        addStatusBtn.onclick = () => new EditStatusModal(this.app, this.plugin, null, () => this.refresh()).open();

        const hiddenLevels = this.getHiddenLevelsForCurrentProject();
        const filteredTasks = this.getFilteredTasks();
        const tasksMap = this.getTasksMap();
        const visibleTasks = filteredTasks.filter(t => {
            if (this.isTaskLevelHidden(t, tasksMap, hiddenLevels)) return false;
            if (this.isTaskCollapsed(t, tasksMap)) return false;
            return true;
        });
        const projects = Array.from(new Set(visibleTasks.map(t => t.project)));

        projects.forEach(proj => {
            const block = parent.createDiv({ cls: 'tt-project-block' });
            const projTitle = block.createEl('h4', { cls: 'tt-project-title' });
            projTitle.innerHTML = `${renderIcon('folder')} ${proj}`;

            const projTasks = visibleTasks.filter(t => t.project === proj);
            const activeTasks = projTasks.filter(t => !t.completed);
            const doneTasks = projTasks.filter(t => t.completed);

            const renderTaskItem = (task, isDone = false) => {
                const item = block.createDiv({ cls: `tt-task-item ${isDone ? 'tt-task-item-done' : ''}` });
                item.style.marginLeft = `${task.indentLevel * 12}px`;

                if (task.hasChildren) {
                    const isCollapsed = this.collapsedTasks.has(task.lineIndex);
                    const toggleBtn = item.createSpan({ cls: 'tt-collapse-toggle' });
                    toggleBtn.innerHTML = renderIcon(isCollapsed ? 'chevronRightSmall' : 'chevronDown');
                    toggleBtn.title = isCollapsed ? 'Развернуть подзадачи' : 'Свернуть подзадачи';
                    toggleBtn.onclick = (e) => {
                        e.stopPropagation();
                        if (isCollapsed) {
                            this.collapsedTasks.delete(task.lineIndex);
                        } else {
                            this.collapsedTasks.add(task.lineIndex);
                        }
                        this.renderUI();
                    };
                    if (task.childCount) {
                        const badge = item.createSpan({ cls: 'tt-subtask-count', text: `${task.childCount}` });
                        badge.title = `Подзадач: ${task.childCount}`;
                    }
                }

                const check = item.createEl('input', { type: 'checkbox' });
                check.checked = task.completed;
                check.onclick = (e) => e.stopPropagation();
                check.onchange = async () => {
                    const nextStatus = check.checked ? this.plugin.settings.doneStatusId : 'todo';
                    await TaskEngine.updateTaskStatus(this.app, this.plugin.settings, task, nextStatus);
                    await this.refresh();
                };

                const pInfo = PRIORITY_LABELS[task.priority || 1];
                const pBadge = item.createSpan({ text: pInfo.badge, cls: `tt-priority-badge ${pInfo.class}` });
                pBadge.title = pInfo.label;

                const stConfig = this.plugin.settings.statuses.find(s => s.id === task.status);

                const attachStatusBadgeEvents = (badge) => {
                    badge.title = 'Нажмите для редактирования статуса';
                    badge.onclick = (e) => {
                        e.stopPropagation();
                        if (stConfig) {
                            new EditStatusModal(this.app, this.plugin, stConfig, () => this.refresh()).open();
                        }
                    };
                };

                if (this.treeStatusPosition === 'inline') {
                    if (stConfig) {
                        const badge = item.createSpan({ text: stConfig.label, cls: 'tt-status-badge' });
                        badge.style.backgroundColor = stConfig.color;
                        attachStatusBadgeEvents(badge);
                    }
                    item.createSpan({ text: task.text, cls: 'tt-task-text' });
                    if (task.dueDate) item.createSpan({ cls: 'tt-date-tag' }).innerHTML = `${renderIcon('calendar')} ${task.dueDate}`;
                    if (task.completionDate) item.createSpan({ cls: 'tt-date-tag' }).innerHTML = `${renderIcon('check')} ${task.completionDate}`;
                } else {
                    item.createSpan({ text: task.text, cls: 'tt-task-text' });
                    if (task.dueDate) item.createSpan({ cls: 'tt-date-tag' }).innerHTML = `${renderIcon('calendar')} ${task.dueDate}`;
                    if (task.completionDate) item.createSpan({ cls: 'tt-date-tag' }).innerHTML = `${renderIcon('check')} ${task.completionDate}`;
                    if (stConfig) {
                        const badge = item.createSpan({ text: stConfig.label, cls: 'tt-status-badge' });
                        badge.style.backgroundColor = stConfig.color;
                        attachStatusBadgeEvents(badge);
                    }
                }

                item.onclick = (e) => {
                    if (e.target !== check && !e.target.closest('.tt-collapse-toggle') && !e.target.classList.contains('tt-status-badge')) {
                        TaskEngine.openAndHighlightTask(this.app, this.plugin.settings, task.lineIndex);
                    }
                };

                item.oncontextmenu = (e) => this.openTaskContextMenu(e, task);
            };

            activeTasks.forEach(task => renderTaskItem(task, false));

            if (doneTasks.length > 0) {
                const divider = block.createDiv({ cls: 'tt-done-divider' });
                divider.createSpan({ text: `Завершенные (${doneTasks.length})` });
                doneTasks.forEach(task => renderTaskItem(task, true));
            }
        });
    }

    attachTaskDragEvents(el, task) {
        el.setAttribute('draggable', 'true');

        el.addEventListener('dragstart', (e) => {
            el.addClass('tt-is-dragging');

            const ghost = document.createElement('div');
            ghost.className = 'tt-drag-ghost';
            ghost.textContent = task.text;

            const stConfig = this.plugin.settings.statuses.find(s => s.id === task.status);
            ghost.style.backgroundColor = stConfig ? stConfig.color : 'var(--interactive-accent)';

            document.body.appendChild(ghost);

            if (e.dataTransfer && e.dataTransfer.setDragImage) {
                e.dataTransfer.setDragImage(ghost, 15, 15);
            }

            e.dataTransfer.setData('text/plain', JSON.stringify({ lineIndex: task.lineIndex }));

            setTimeout(() => ghost.remove(), 0);
        });

        el.addEventListener('dragend', () => {
            el.removeClass('tt-is-dragging');
        });
    }

    attachBarResizeEvents(barEl, task) {
        const leftHandle = barEl.querySelector('.tt-handle-left');
        const rightHandle = barEl.querySelector('.tt-handle-right');

        const startResize = (e, handleType) => {
            e.stopPropagation();
            e.preventDefault();

            document.body.classList.add('tt-resizing-active');
            let targetDate = handleType === 'left' ? (task.startDate || task.dueDate) : (task.dueDate || task.startDate);

            const onMouseMove = (moveEvent) => {
                const dayCells = Array.from(document.querySelectorAll('.tt-calendar-day'));
                let hoveredCell = null;

                for (const cell of dayCells) {
                    const rect = cell.getBoundingClientRect();
                    if (
                        moveEvent.clientX >= rect.left &&
                        moveEvent.clientX <= rect.right &&
                        moveEvent.clientY >= rect.top &&
                        moveEvent.clientY <= rect.bottom
                    ) {
                        hoveredCell = cell;
                        break;
                    }
                }

                document.querySelectorAll('.tt-day-resize-target').forEach(el => el.classList.remove('tt-day-resize-target'));

                if (hoveredCell && hoveredCell.dataset.date) {
                    targetDate = hoveredCell.dataset.date;
                    hoveredCell.classList.add('tt-day-resize-target');
                }
            };

            const onMouseUp = async () => {
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
                document.body.classList.remove('tt-resizing-active');
                document.querySelectorAll('.tt-day-resize-target').forEach(el => el.classList.remove('tt-day-resize-target'));

                if (targetDate) {
                    let newStart = task.startDate || task.dueDate;
                    let newDue = task.dueDate || task.startDate;

                    if (handleType === 'left') {
                        newStart = targetDate;
                        if (newStart > newDue) newDue = newStart;
                    } else {
                        newDue = targetDate;
                        if (newDue < newStart) newStart = newDue;
                    }

                    await TaskEngine.updateTaskDates(this.app, this.plugin.settings, task, newStart, newDue);
                    await this.refresh();
                }
            };

            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        };

        if (leftHandle) {
            leftHandle.addEventListener('mousedown', (e) => startResize(e, 'left'));
        }
        if (rightHandle) {
            rightHandle.addEventListener('mousedown', (e) => startResize(e, 'right'));
        }
    }

    renderCalendar(parent) {
        const calendarContainer = parent.createDiv({ cls: 'tt-calendar-container' });
        const filteredTasks = this.getFilteredTasks();
        const tasksMap = this.getTasksMap();

        const sidebar = calendarContainer.createDiv({ cls: 'tt-unscheduled-sidebar' });
        
        const sidebarHeader = sidebar.createDiv({ cls: 'tt-unscheduled-header' });
        const hideDone = this.plugin.settings.hideDoneUnscheduled;

        const hiddenLevels = this.getHiddenLevelsForCurrentProject();
        let unscheduledTasks = filteredTasks.filter(t => !t.startDate && !t.dueDate);
        if (hideDone) {
            unscheduledTasks = unscheduledTasks.filter(t => !t.completed && t.status !== this.plugin.settings.doneStatusId);
        }
        if (hiddenLevels.length > 0) {
            unscheduledTasks = unscheduledTasks.filter(t => !this.isTaskLevelHidden(t, tasksMap, hiddenLevels));
        }

        const visibleUnscheduled = unscheduledTasks.filter(t => !this.isTaskCollapsed(t, tasksMap));

        const sideTitle = sidebarHeader.createEl('h4');
        sideTitle.innerHTML = `${renderIcon('list')} Без даты (${visibleUnscheduled.length})`;

        const toggleHideBtn = sidebarHeader.createEl('button', {
            cls: `tt-icon-btn ${hideDone ? 'is-active' : ''}`,
            title: hideDone ? 'Показать все задачи' : 'Скрыть выполненные задачи'
        });
        toggleHideBtn.innerHTML = hideDone
            ? `${renderIcon('eyeOff')} <span>Скрыты</span>`
            : `${renderIcon('eye')} <span>Все</span>`;

        toggleHideBtn.onclick = async () => {
            this.plugin.settings.hideDoneUnscheduled = !this.plugin.settings.hideDoneUnscheduled;
            await this.plugin.saveSettings();
            this.renderUI();
        };

        const unscheduledList = sidebar.createDiv({ cls: 'tt-unscheduled-list' });
        visibleUnscheduled.forEach(task => {
            const isSubtask = task.indentLevel > 0 || task.parentText;
            const card = unscheduledList.createDiv({ cls: `tt-unscheduled-card ${isSubtask ? 'tt-subtask-card' : ''}` });
            if (task.indentLevel > 0) {
                card.style.marginLeft = `${task.indentLevel * 12}px`;
            }

            const topRow = card.createDiv({ cls: 'tt-unscheduled-card-top' });
            topRow.createDiv({ cls: 'tt-card-project' }).innerHTML = `${renderIcon('folder')} ${task.project}`;

            const badgesDiv = topRow.createDiv({ cls: 'tt-card-badges' });
            const stConfig = this.plugin.settings.statuses.find(s => s.id === task.status);
            if (stConfig) {
                const stBadge = badgesDiv.createSpan({ text: stConfig.label, cls: 'tt-status-badge' });
                stBadge.style.backgroundColor = stConfig.color;
                stBadge.title = 'Нажмите для редактирования статуса';
                stBadge.onclick = (e) => {
                    e.stopPropagation();
                    new EditStatusModal(this.app, this.plugin, stConfig, () => this.refresh()).open();
                };
            }
            const pInfo = PRIORITY_LABELS[task.priority || 1];
            const pBadge = badgesDiv.createSpan({ text: pInfo.badge, cls: `tt-priority-badge ${pInfo.class}` });
            pBadge.title = pInfo.label;

            if (task.parentText) {
                card.createDiv({ cls: 'tt-subtask-indicator', text: `↳ ${task.parentText}` });
            }

            const titleRow = card.createDiv({ cls: 'tt-card-title-row' });

            if (task.hasChildren) {
                const isCollapsed = this.collapsedTasks.has(task.lineIndex);
                const toggleBtn = titleRow.createSpan({ cls: 'tt-collapse-toggle' });
                toggleBtn.innerHTML = renderIcon(isCollapsed ? 'chevronRightSmall' : 'chevronDown');
                toggleBtn.title = isCollapsed ? 'Развернуть подзадачи' : 'Свернуть подзадачи';
                toggleBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (isCollapsed) {
                        this.collapsedTasks.delete(task.lineIndex);
                    } else {
                        this.collapsedTasks.add(task.lineIndex);
                    }
                    this.renderUI();
                };
                if (task.childCount) {
                    const badge = titleRow.createSpan({ cls: 'tt-subtask-count', text: `${task.childCount}` });
                    badge.title = `Подзадач: ${task.childCount}`;
                }
            }

            titleRow.createSpan({ cls: 'tt-unscheduled-card-text', text: task.text });

            this.attachTaskDragEvents(card, task);

            card.onclick = (e) => {
                if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON' && !e.target.closest('.tt-collapse-toggle') && !e.target.classList.contains('tt-status-badge')) {
                    TaskEngine.openAndHighlightTask(this.app, this.plugin.settings, task.lineIndex);
                }
            };

            card.oncontextmenu = (e) => this.openTaskContextMenu(e, task);
        });

        const mainArea = calendarContainer.createDiv({ cls: 'tt-calendar-main' });

        const nav = mainArea.createDiv({ cls: 'tt-calendar-nav' });
        
        const navLeft = nav.createDiv({ cls: 'tt-calendar-nav-left' });
        const prevBtn = navLeft.createEl('button', { cls: 'tt-icon-btn' });
        prevBtn.innerHTML = renderIcon('chevronLeft');

        const monthNames = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
        navLeft.createSpan({ text: `${monthNames[this.calendarMonth]} ${this.calendarYear}`, cls: 'tt-calendar-nav-title' });

        const nextBtn = navLeft.createEl('button', { cls: 'tt-icon-btn' });
        nextBtn.innerHTML = renderIcon('chevronRight');

        prevBtn.onclick = () => {
            this.calendarMonth--;
            if (this.calendarMonth < 0) {
                this.calendarMonth = 11;
                this.calendarYear--;
            }
            this.renderUI();
        };

        nextBtn.onclick = () => {
            this.calendarMonth++;
            if (this.calendarMonth > 11) {
                this.calendarMonth = 0;
                this.calendarYear++;
            }
            this.renderUI();
        };

        const weekdaysHeader = mainArea.createDiv({ cls: 'tt-calendar-weekdays' });
        ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach(w => weekdaysHeader.createDiv({ text: w }));

        const weeks = this.getWeeksForMonth(this.calendarYear, this.calendarMonth);
        const weeksGrid = mainArea.createDiv({ cls: 'tt-calendar-weeks-grid' });

        let scheduledTasks = filteredTasks.filter(t => t.startDate || t.dueDate);
        if (hiddenLevels.length > 0) {
            scheduledTasks = scheduledTasks.filter(t => !this.isTaskLevelHidden(t, tasksMap, hiddenLevels));
        }
        const todayStr = formatDate(new Date());

        weeks.forEach(weekDays => {
            const weekRow = weeksGrid.createDiv({ cls: 'tt-calendar-week-row' });
            const bgGrid = weekRow.createDiv({ cls: 'tt-week-days-bg' });

            weekDays.forEach((dayInfo) => {
                const isToday = dayInfo.dateStr === todayStr;
                const dayCell = bgGrid.createDiv({
                    cls: `tt-calendar-day ${!dayInfo.isCurrentMonth ? 'tt-other-month' : ''} ${isToday ? 'tt-today' : ''}`
                });
                dayCell.dataset.date = dayInfo.dateStr;
                dayCell.createDiv({ text: `${dayInfo.dayNum}`, cls: 'tt-day-number' });

                dayCell.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    dayCell.addClass('tt-day-drag-over');
                });

                dayCell.addEventListener('dragleave', () => {
                    dayCell.removeClass('tt-day-drag-over');
                });

                dayCell.addEventListener('drop', async (e) => {
                    e.preventDefault();
                    dayCell.removeClass('tt-day-drag-over');
                    const rawData = e.dataTransfer.getData('text/plain');
                    if (rawData) {
                        try {
                            const data = JSON.parse(rawData);
                            if (data.lineIndex !== undefined) {
                                const task = this.tasks.find(t => t.lineIndex === data.lineIndex);
                                if (task) {
                                    let newStart = dayInfo.dateStr;
                                    let newDue = dayInfo.dateStr;

                                    if (task.startDate && task.dueDate && task.startDate !== task.dueDate) {
                                        const durationDays = getDaysDiff(task.startDate, task.dueDate);
                                        if (durationDays > 0) {
                                            newDue = addDaysToDateStr(newStart, durationDays);
                                        }
                                    }

                                    await TaskEngine.updateTaskDates(this.app, this.plugin.settings, task, newStart, newDue);
                                    await this.refresh();
                                }
                            }
                        } catch(err) {}
                    }
                });
            });

            const tasksLayer = weekRow.createDiv({ cls: 'tt-week-tasks-layer' });
            const weekStartStr = weekDays[0].dateStr;
            const weekEndStr = weekDays[6].dateStr;

            const weekTasks = scheduledTasks.filter(t => {
                const tStart = t.startDate || t.dueDate;
                const tDue = t.dueDate || t.startDate;
                return tStart <= weekEndStr && tDue >= weekStartStr;
            });

            weekTasks.sort((a, b) => {
                const aStart = a.startDate || a.dueDate;
                const bStart = b.startDate || b.dueDate;
                if (aStart !== bStart) return aStart.localeCompare(bStart);
                const aLen = getDaysDiff(aStart, a.dueDate || a.startDate);
                const bLen = getDaysDiff(bStart, b.dueDate || b.startDate);
                return bLen - aLen;
            });

            const occupiedSlots = [];

            weekTasks.forEach(task => {
                const tStart = task.startDate || task.dueDate;
                const tDue = task.dueDate || task.startDate;

                let startColIndex = weekDays.findIndex(d => d.dateStr === tStart);
                if (startColIndex === -1) startColIndex = 0;

                let endColIndex = weekDays.findIndex(d => d.dateStr === tDue);
                if (endColIndex === -1) endColIndex = 6;

                const startCol = startColIndex + 1;
                const colSpan = endColIndex - startColIndex + 1;

                let rowIndex = 1;
                while (true) {
                    let slotAvailable = true;
                    for (let c = startColIndex; c <= endColIndex; c++) {
                        if (occupiedSlots[c] && occupiedSlots[c][rowIndex]) {
                            slotAvailable = false;
                            break;
                        }
                    }
                    if (slotAvailable) break;
                    rowIndex++;
                }

                for (let c = startColIndex; c <= endColIndex; c++) {
                    if (!occupiedSlots[c]) occupiedSlots[c] = [];
                    occupiedSlots[c][rowIndex] = true;
                }

                const stConfig = this.plugin.settings.statuses.find(s => s.id === task.status);
                const barColor = stConfig ? stConfig.color : 'var(--interactive-accent)';

                const isDone = task.completed || task.status === this.plugin.settings.doneStatusId;
                const barClasses = ['tt-calendar-bar'];
                if (isDone) barClasses.push('tt-bar-completed');

                const bar = tasksLayer.createDiv({ cls: barClasses.join(' ') });
                bar.style.gridColumn = `${startCol} / span ${colSpan}`;
                bar.style.gridRow = `${rowIndex}`;
                bar.style.backgroundColor = barColor;

                bar.createDiv({ cls: 'tt-handle tt-handle-left', title: 'Изменить дату начала' });

                const pInfo = PRIORITY_LABELS[task.priority || 1];
                const pBadge = bar.createSpan({ text: pInfo.badge, cls: `tt-priority-badge ${pInfo.class} tt-bar-p-badge` });
                pBadge.title = pInfo.label;

                bar.createSpan({ cls: 'tt-bar-title', text: task.text });
                if (task.childCount) {
                    const badge = bar.createSpan({ cls: 'tt-subtask-count tt-bar-subtask-count', text: `${task.childCount}` });
                    badge.title = `Подзадач: ${task.childCount}`;
                }

                bar.createDiv({ cls: 'tt-handle tt-handle-right', title: 'Изменить дедлайн' });

                this.attachBarResizeEvents(bar, task);
                this.attachTaskDragEvents(bar, task);

                bar.onclick = (e) => {
                    if (!e.target.classList.contains('tt-handle')) {
                        e.stopPropagation();
                        TaskEngine.openAndHighlightTask(this.app, this.plugin.settings, task.lineIndex);
                    }
                };

                bar.oncontextmenu = (e) => this.openTaskContextMenu(e, task);
            });
        });
    }

    getWeeksForMonth(year, month) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        let dayOfWeek = firstDay.getDay() - 1;
        if (dayOfWeek === -1) dayOfWeek = 6;

        const weeks = [];
        let currentWeek = [];

        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = dayOfWeek - 1; i >= 0; i--) {
            const d = new Date(year, month - 1, prevMonthLastDay - i);
            currentWeek.push({ dateStr: formatDate(d), dayNum: d.getDate(), isCurrentMonth: false });
        }

        for (let d = 1; d <= lastDay.getDate(); d++) {
            const dateObj = new Date(year, month, d);
            currentWeek.push({ dateStr: formatDate(dateObj), dayNum: d, isCurrentMonth: true });
            if (currentWeek.length === 7) {
                weeks.push(currentWeek);
                currentWeek = [];
            }
        }

        if (currentWeek.length > 0) {
            let nextD = 1;
            while (currentWeek.length < 7) {
                const d = new Date(year, month + 1, nextD);
                currentWeek.push({ dateStr: formatDate(d), dayNum: d.getDate(), isCurrentMonth: false });
                nextD++;
            }
            weeks.push(currentWeek);
        }

        return weeks;
    }
}

class DeleteStatusConfirmModal extends obsidian.Modal {
    constructor(app, plugin, statusToDelete, onSuccess) {
        super(app);
        this.plugin = plugin;
        this.statusToDelete = statusToDelete;
        this.onSuccess = onSuccess;
    }

    async onOpen() {
        const { contentEl } = this;
        contentEl.empty();

        const allTasks = await TaskEngine.parseMasterFile(this.app, this.plugin.settings);
        const tasksInStatus = allTasks.filter(t => t.status === this.statusToDelete.id);

        if (tasksInStatus.length === 0) {
            await this.deleteStatusDirectly();
            this.close();
            if (this.onSuccess) this.onSuccess();
            return;
        }

        contentEl.createEl('h2', { text: `Удаление статуса "${this.statusToDelete.label}"` });

        const warningDiv = contentEl.createDiv({ cls: 'tt-delete-warning-box' });
        warningDiv.createEl('p', { 
            text: `⚠️ Предупреждение: Вы собираетесь удалить статус, в котором сейчас находится ${tasksInStatus.length} задач(и)!` 
        });

        contentEl.createEl('p', { text: 'Выберите action, что сделать с этими задачами:' });

        const otherStatuses = this.plugin.settings.statuses.filter(s => s.id !== this.statusToDelete.id);
        let selectedAction = 'move';
        let targetStatusId = otherStatuses[0]?.id || '';

        const actionRadioGroup = contentEl.createDiv({ cls: 'tt-delete-radio-group' });

        // Вариант 1: Переместить задачи в другой статус
        const option1 = actionRadioGroup.createDiv({ cls: 'tt-radio-option' });
        const label1 = option1.createEl('label', { cls: 'tt-radio-label' });
        const radio1 = label1.createEl('input', { type: 'radio', name: 'delete-action', value: 'move' });
        radio1.checked = true;
        label1.createSpan({ text: 'Переместить задачи в статус:' });

        const selectDropdown = option1.createEl('select', { cls: 'dropdown' });
        otherStatuses.forEach(s => {
            const opt = selectDropdown.createEl('option', { value: s.id, text: s.label });
            if (s.id === targetStatusId) opt.selected = true;
        });

        const updateSelection = (action) => {
            selectedAction = action;
            radio1.checked = (action === 'move');
            radio2.checked = (action === 'unassigned');
        };

        option1.onclick = (e) => {
            updateSelection('move');
        };

        selectDropdown.onchange = (e) => {
            e.stopPropagation();
            targetStatusId = e.target.value;
            updateSelection('move');
        };

        // Вариант 2: Оставить без статуса (создать временный)
        const option2 = actionRadioGroup.createDiv({ cls: 'tt-radio-option' });
        const label2 = option2.createEl('label', { cls: 'tt-radio-label' });
        const radio2 = label2.createEl('input', { type: 'radio', name: 'delete-action', value: 'unassigned' });
        label2.createSpan({ text: 'Оставить пока без статуса' });

        option2.createDiv({ 
            cls: 'tt-radio-desc', 
            text: 'Задачи перейдут во временный статус "Без статуса", который автоматически удалится, когда вы разберете все задачи из него.' 
        });

        option2.onclick = () => {
            updateSelection('unassigned');
        };

        radio1.onchange = () => updateSelection('move');
        radio2.onchange = () => updateSelection('unassigned');

        // Кнопки управления
        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText('Отмена')
                .onClick(() => this.close()))
            .addButton(btn => btn
                .setButtonText('Подтвердить удаление')
                .setWarning()
                .onClick(async () => {
                    if (selectedAction === 'move') {
                        if (!targetStatusId) return;
                        await TaskEngine.updateMultipleTasksStatus(this.app, this.plugin.settings, tasksInStatus, targetStatusId);
                    } else if (selectedAction === 'unassigned') {
                        let unassignedStatus = this.plugin.settings.statuses.find(s => s.id === 'unassigned');
                        if (!unassignedStatus) {
                            unassignedStatus = {
                                id: 'unassigned',
                                label: 'Без статуса',
                                color: '#95a5a6',
                                isTemporary: true
                            };
                            this.plugin.settings.statuses.push(unassignedStatus);
                        }
                        await TaskEngine.updateMultipleTasksStatus(this.app, this.plugin.settings, tasksInStatus, 'unassigned');
                    }

                    await this.deleteStatusDirectly();
                    this.close();
                    if (this.onSuccess) this.onSuccess();
                }));
    }

    async deleteStatusDirectly() {
        const idx = this.plugin.settings.statuses.findIndex(s => s.id === this.statusToDelete.id);
        if (idx !== -1) {
            this.plugin.settings.statuses.splice(idx, 1);
            if (this.plugin.settings.doneStatusId === this.statusToDelete.id) {
                this.plugin.settings.doneStatusId = this.plugin.settings.statuses[0]?.id || '';
            }
            await this.plugin.saveSettings();
        }
    }
}

class EditStatusModal extends obsidian.Modal {
    constructor(app, plugin, statusToEdit, onSuccess) {
        super(app);
        this.plugin = plugin;
        this.statusToEdit = statusToEdit;
        this.onSuccess = onSuccess;
    }

    onOpen() {
        const { contentEl } = this;
        const isEdit = !!this.statusToEdit;
        contentEl.createEl('h3', { text: isEdit ? 'Редактировать статус' : 'Добавить новый статус' });

        let label = isEdit ? this.statusToEdit.label : '';
        let idTag = isEdit ? this.statusToEdit.id : '';
        let color = isEdit ? this.statusToEdit.color : PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];
        let isDone = isEdit ? (this.plugin.settings.doneStatusId === this.statusToEdit.id) : false;

        new obsidian.Setting(contentEl)
            .setName('Название статуса')
            .setDesc('Отображаемое заглавное имя статуса')
            .addText(t => {
                t.setValue(label);
                t.onChange(v => {
                    label = v;
                    if (!isEdit && !idTag) {
                        idTag = v.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^\w_-]/g, '');
                    }
                });
            });

        new obsidian.Setting(contentEl)
            .setName('Тег статуса (ID)')
            .setDesc(`Идентификатор статуса в заметках (например, ${this.plugin.settings.statusPrefix}id)`)
            .addText(t => {
                t.setValue(idTag);
                t.onChange(v => idTag = v.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^\w_-]/g, ''));
            });

        new obsidian.Setting(contentEl)
            .setName('Установить как Done-статус')
            .setDesc('Отмечает задачи с этим статусом как завершённые [x]')
            .addToggle(toggle => {
                toggle.setValue(isDone);
                toggle.onChange(val => isDone = val);
            });

        const colorSetting = new obsidian.Setting(contentEl)
            .setName('Цвет статуса');

        const colorWrap = colorSetting.controlEl.createDiv({ cls: 'tt-status-color-wrap' });
        const colorPicker = colorWrap.createEl('input', { type: 'color', value: color });
        const hexInput = colorWrap.createEl('input', { type: 'text', value: color });
        hexInput.style.width = '75px';

        colorPicker.oninput = (e) => {
            color = e.target.value;
            hexInput.value = color;
        };
        hexInput.onchange = (e) => {
            let val = e.target.value.trim();
            if (!val.startsWith('#')) val = '#' + val;
            color = val;
            colorPicker.value = color;
        };

        const chipsGrid = colorWrap.createDiv({ cls: 'tt-pastel-chips-grid' });
        PASTEL_COLORS.forEach(hex => {
            const chip = chipsGrid.createDiv({ cls: 'tt-pastel-chip' });
            chip.style.backgroundColor = hex;
            chip.onclick = () => {
                color = hex;
                colorPicker.value = hex;
                hexInput.value = hex;
            };
        });

        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText(isEdit ? 'Сохранить' : 'Создать')
                .setCta()
                .onClick(async () => {
                    if (!label.trim()) return;

                    const finalId = idTag || label.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^\w_-]/g, '') || `status_${Date.now()}`;

                    if (isEdit) {
                        const oldId = this.statusToEdit.id;
                        this.statusToEdit.label = label.trim();
                        this.statusToEdit.id = finalId;
                        this.statusToEdit.color = color;

                        if (this.plugin.settings.doneStatusId === oldId) {
                            if (isDone) {
                                this.plugin.settings.doneStatusId = finalId;
                            } else {
                                this.plugin.settings.doneStatusId = '';
                            }
                        } else if (isDone) {
                            this.plugin.settings.doneStatusId = finalId;
                        }
                    } else {
                        this.plugin.settings.statuses.push({
                            id: finalId,
                            label: label.trim(),
                            color: color
                        });

                        if (isDone) {
                            this.plugin.settings.doneStatusId = finalId;
                        }
                    }

                    await this.plugin.saveSettings();
                    this.close();
                    if (this.onSuccess) this.onSuccess();
                }));
    }
}

class ManageStatusesModal extends obsidian.Modal {
    constructor(app, plugin, onSuccess) {
        super(app);
        this.plugin = plugin;
        this.onSuccess = onSuccess;
    }

    onOpen() {
        this.render();
    }

    render() {
        const { contentEl } = this;
        contentEl.empty();
        contentEl.createEl('h2', { text: 'Управление статусами' });

        let draggedIndex = null;
        const listContainer = contentEl.createDiv({ cls: 'tt-status-settings-list' });

        this.plugin.settings.statuses.forEach((status, idx) => {
            const item = listContainer.createDiv({ cls: 'tt-status-settings-item' });
            item.setAttribute('draggable', 'true');

            const dragSpan = item.createSpan({ cls: 'tt-drag-handle' });
            dragSpan.innerHTML = renderIcon('grip');

            const idInput = item.createEl('input', { type: 'text', value: status.id, placeholder: 'ID (Тег)' });
            idInput.style.width = '90px';
            idInput.onchange = async (e) => {
                const oldId = status.id;
                const newId = e.target.value.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^\w_-]/g, '');
                status.id = newId;
                if (this.plugin.settings.doneStatusId === oldId) {
                    this.plugin.settings.doneStatusId = newId;
                }
                await this.plugin.saveSettings();
                this.onSuccess();
            };

            const labelInput = item.createEl('input', { type: 'text', value: status.label, placeholder: 'Название' });
            labelInput.style.flex = '1';
            labelInput.onchange = async (e) => {
                status.label = e.target.value.trim();
                await this.plugin.saveSettings();
                this.onSuccess();
            };

            const isDoneCheckbox = item.createEl('input', { type: 'checkbox' });
            isDoneCheckbox.checked = (this.plugin.settings.doneStatusId === status.id);
            isDoneCheckbox.title = 'Установить как Done-статус';
            isDoneCheckbox.onchange = async () => {
                if (isDoneCheckbox.checked) {
                    this.plugin.settings.doneStatusId = status.id;
                } else if (this.plugin.settings.doneStatusId === status.id) {
                    this.plugin.settings.doneStatusId = '';
                }
                await this.plugin.saveSettings();
                this.onSuccess();
                this.render();
            };

            const colorWrap = item.createDiv({ cls: 'tt-status-color-wrap' });
            const textHexInput = colorWrap.createEl('input', { type: 'text', value: status.color, placeholder: '#HEX' });
            textHexInput.style.width = '70px';

            const colorWheelInput = colorWrap.createEl('input', { type: 'color', value: status.color });

            textHexInput.onchange = async (e) => {
                let val = e.target.value.trim();
                if (!val.startsWith('#')) val = '#' + val;
                status.color = val;
                colorWheelInput.value = val;
                await this.plugin.saveSettings();
                this.onSuccess();
            };

            colorWheelInput.onchange = async (e) => {
                const val = e.target.value;
                status.color = val;
                textHexInput.value = val;
                await this.plugin.saveSettings();
                this.onSuccess();
            };

            if (!status.isTemporary) {
                const delBtn = item.createEl('button', { cls: 'tt-icon-btn' });
                delBtn.innerHTML = renderIcon('trash');
                delBtn.title = 'Удалить статус';
                delBtn.onclick = () => {
                    new DeleteStatusConfirmModal(this.app, this.plugin, status, () => {
                        this.onSuccess();
                        this.render();
                    }).open();
                };
            } else {
                const tempLabel = item.createSpan({ text: '[Временный]', cls: 'tt-temp-badge-inline' });
                tempLabel.title = 'Этот статус будет удален автоматически, когда вы переместите из него все задачи.';
            }

            item.addEventListener('dragstart', () => {
                draggedIndex = idx;
                item.style.opacity = '0.5';
            });

            item.addEventListener('dragend', () => {
                item.style.opacity = '1';
                draggedIndex = null;
            });

            item.addEventListener('dragover', (e) => e.preventDefault());

            item.addEventListener('drop', async (e) => {
                e.preventDefault();
                if (draggedIndex !== null && draggedIndex !== idx) {
                    const movedItem = this.plugin.settings.statuses.splice(draggedIndex, 1)[0];
                    this.plugin.settings.statuses.splice(idx, 0, movedItem);
                    await this.plugin.saveSettings();
                    this.onSuccess();
                    this.render();
                }
            });
        });

        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText('+ Добавить новый статус')
                .setCta()
                .onClick(() => {
                    new EditStatusModal(this.app, this.plugin, null, async () => {
                        this.onSuccess();
                        this.render();
                    }).open();
                }));
    }
}

class EditDatesModal extends obsidian.Modal {
    constructor(app, plugin, task, onSuccess) {
        super(app);
        this.plugin = plugin;
        this.task = task;
        this.onSuccess = onSuccess;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h3', { text: `Даты: ${this.task.text}` });

        let startDate = this.task.startDate || '';
        let dueDate = this.task.dueDate || '';

        new obsidian.Setting(contentEl)
            .setName('Дата начала')
            .addText(t => {
                t.inputEl.type = 'date';
                t.setValue(startDate);
                t.onChange(v => startDate = v);
            });

        new obsidian.Setting(contentEl)
            .setName('Дедлайн')
            .addText(t => {
                t.inputEl.type = 'date';
                t.setValue(dueDate);
                t.onChange(v => dueDate = v);
            });

        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText('Сохранить')
                .setCta()
                .onClick(async () => {
                    await TaskEngine.updateTaskDates(this.app, this.plugin.settings, this.task, startDate, dueDate);
                    this.close();
                    this.onSuccess();
                }));
    }
}

class EditTaskTextModal extends obsidian.Modal {
    constructor(app, plugin, task, onSuccess) {
        super(app);
        this.plugin = plugin;
        this.task = task;
        this.onSuccess = onSuccess;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h3', { text: 'Переименовать задачу' });

        let newText = this.task.text;

        new obsidian.Setting(contentEl)
            .setName('Текст задачи')
            .addText(t => {
                t.setValue(newText);
                t.onChange(v => newText = v);
            });

        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText('Сохранить')
                .setCta()
                .onClick(async () => {
                    if (newText.trim()) {
                        await TaskEngine.updateTaskText(this.app, this.plugin.settings, this.task, newText.trim());
                        this.close();
                        this.onSuccess();
                    }
                }));
    }
}

class AddProjectModal extends obsidian.Modal {
    constructor(app, plugin, onSuccess) {
        super(app);
        this.plugin = plugin;
        this.onSuccess = onSuccess;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h2', { text: 'Добавить новый проект' });

        let name = '';
        new obsidian.Setting(contentEl)
            .setName('Название проекта')
            .addText(text => text.onChange(v => name = v));

        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText('Создать')
                .setCta()
                .onClick(async () => {
                    if (name.trim()) {
                        await TaskEngine.addProject(this.app, this.plugin.settings, name.trim());
                        this.close();
                        this.onSuccess();
                    }
                }));
    }
}

class AddTaskModal extends obsidian.Modal {
    constructor(app, plugin, onSuccess, options = {}) {
        super(app);
        this.plugin = plugin;
        this.onSuccess = onSuccess;
        this.initialProject = options.initialProject || null;
        this.initialParentTask = options.initialParentTask || null;
    }

    async onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h2', { text: this.initialParentTask ? 'Добавить подзадачу' : 'Добавить задачу' });

        const projects = await TaskEngine.getAllProjects(this.app, this.plugin.settings);
        const allTasks = await TaskEngine.parseMasterFile(this.app, this.plugin.settings);

        let selectedProject = this.initialProject || (this.initialParentTask ? this.initialParentTask.project : null) || projects[0] || 'Общие задачи';
        let selectedParentTask = this.initialParentTask || null;
        let taskText = '';
        let selectedStatus = this.plugin.settings.statuses[0]?.id || 'todo';
        let selectedPriority = 1;
        let startDate = '';
        let dueDate = '';

        let parentPicker = null;

        new obsidian.Setting(contentEl)
            .setName('Проект')
            .addDropdown(dd => {
                projects.forEach(p => dd.addOption(p, p));
                if (selectedProject) dd.setValue(selectedProject);
                dd.onChange(v => {
                    selectedProject = v;
                    if (parentPicker) {
                        parentPicker.setProject(v);
                    }
                });
            });

        const parentSetting = new obsidian.Setting(contentEl)
            .setClass('tt-parent-setting-item')
            .setName('Родительская задача')
            .setDesc('Необязательно. Привязывает создаваемую задачу как подзадачу');

        parentPicker = createParentTaskPicker(
            parentSetting.controlEl,
            allTasks,
            selectedProject,
            selectedParentTask
        );

        new obsidian.Setting(contentEl)
            .setName('Текст задачи')
            .addTextArea(text => {
                text.inputEl.rows = 4;
                text.inputEl.style.width = '100%';
                text.onChange(v => taskText = v);
            });

        new obsidian.Setting(contentEl)
            .setName('Статус')
            .addDropdown(dd => {
                this.plugin.settings.statuses.forEach(s => dd.addOption(s.id, s.label));
                dd.onChange(v => selectedStatus = v);
            });

        new obsidian.Setting(contentEl)
            .setName('Приоритет')
            .addDropdown(dd => {
                [1, 2, 3, 4, 5].forEach(p => dd.addOption(String(p), PRIORITY_LABELS[p].label));
                dd.setValue('1');
                dd.onChange(v => selectedPriority = parseInt(v, 10));
            });

        const startDateSetting = new obsidian.Setting(contentEl)
            .setName('Дата начала')
            .setDesc('Выберите дату начала выполнения');

        const startContainer = startDateSetting.controlEl.createDiv({ cls: 'tt-modal-date-picker' });
        const startInput = startContainer.createEl('input', { type: 'date', cls: 'tt-styled-date-input' });
        startInput.onchange = (e) => startDate = e.target.value;

        const startPresets = startContainer.createDiv({ cls: 'tt-date-presets' });
        const addStartPreset = (label, days) => {
            const btn = startPresets.createEl('span', { text: label, cls: 'tt-preset-chip' });
            btn.onclick = () => {
                startDate = formatDateOffset(days);
                startInput.value = startDate;
            };
        };
        addStartPreset('Сегодня', 0);
        addStartPreset('Завтра', 1);
        addStartPreset('+2 дня', 2);
        addStartPreset('Неделя', 7);

        const dueDateSetting = new obsidian.Setting(contentEl)
            .setName('Дедлайн')
            .setDesc('Ожидаемая дата выполнения');

        const dueContainer = dueDateSetting.controlEl.createDiv({ cls: 'tt-modal-date-picker' });
        const dueInput = dueContainer.createEl('input', { type: 'date', cls: 'tt-styled-date-input' });
        dueInput.onchange = (e) => dueDate = e.target.value;

        const duePresets = dueContainer.createDiv({ cls: 'tt-date-presets' });
        const addDuePreset = (label, days) => {
            const btn = duePresets.createEl('span', { text: label, cls: 'tt-preset-chip' });
            btn.onclick = () => {
                dueDate = formatDateOffset(days);
                dueInput.value = dueDate;
            };
        };
        addDuePreset('Сегодня', 0);
        addDuePreset('Завтра', 1);
        addDuePreset('+2 дня', 2);
        addDuePreset('Неделя', 7);

        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText('Сохранить')
                .setCta()
                .onClick(async () => {
                    if (taskText.trim()) {
                        const finalParent = parentPicker ? parentPicker.getSelectedParent() : null;
                        await TaskEngine.addTask(
                            this.app,
                            this.plugin.settings,
                            selectedProject,
                            taskText.trim(),
                            selectedStatus,
                            selectedPriority,
                            startDate,
                            dueDate,
                            finalParent
                        );
                        if (finalParent) {
                            const leaf = this.app.workspace.getLeavesOfType('custom-task-tracker-view')[0];
                            if (leaf && leaf.view instanceof TaskTrackerView) {
                                leaf.view.collapsedTasks.delete(finalParent.lineIndex);
                            }
                        }
                        this.close();
                        this.onSuccess();
                    }
                }));
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

class ChangeTaskParentModal extends obsidian.Modal {
    constructor(app, plugin, task, onSuccess) {
        super(app);
        this.plugin = plugin;
        this.task = task;
        this.onSuccess = onSuccess;
    }

    async onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h2', { text: 'Сменить родителя задачи' });

        const desc = contentEl.createEl('p', { cls: 'tt-modal-task-info' });
        desc.createSpan({ text: 'Задача: ' });
        desc.createEl('strong', { text: this.task.text });
        desc.createSpan({ text: ` (Проект: ${this.task.project})` });

        const allTasks = await TaskEngine.parseMasterFile(this.app, this.plugin.settings);
        const tasksMap = new Map(allTasks.map(t => [t.lineIndex, t]));

        let currentParent = null;
        if (this.task.parentLineIndex !== null && this.task.parentLineIndex !== undefined) {
            currentParent = tasksMap.get(this.task.parentLineIndex) || null;
        }

        const isDescendant = (candidate) => {
            if (candidate.lineIndex === this.task.lineIndex) return true;
            let cur = candidate.parentLineIndex;
            while (cur !== null && cur !== undefined) {
                if (cur === this.task.lineIndex) return true;
                const p = tasksMap.get(cur);
                if (!p) break;
                cur = p.parentLineIndex;
            }
            return false;
        };

        const parentSetting = new obsidian.Setting(contentEl)
            .setClass('tt-parent-setting-item')
            .setName('Новый родитель')
            .setDesc('Выберите родительскую задачу или оставьте пустым для корневой задачи');

        const parentPicker = createParentTaskPicker(
            parentSetting.controlEl,
            allTasks,
            this.task.project,
            currentParent,
            (candidate) => isDescendant(candidate)
        );

        new obsidian.Setting(contentEl)
            .addButton(btn => btn
                .setButtonText('Сохранить')
                .setCta()
                .onClick(async () => {
                    const newParent = parentPicker.getSelectedParent();
                    const oldParentLine = currentParent ? currentParent.lineIndex : null;
                    const newParentLine = newParent ? newParent.lineIndex : null;

                    if (oldParentLine === newParentLine) {
                        this.close();
                        return;
                    }

                    const ok = await TaskEngine.moveTaskToParent(
                        this.app,
                        this.plugin.settings,
                        this.task,
                        newParent
                    );

                    if (ok) {
                        new obsidian.Notice('Родительская задача обновлена');
                        const leaf = this.app.workspace.getLeavesOfType('custom-task-tracker-view')[0];
                        if (leaf && leaf.view instanceof TaskTrackerView && newParent) {
                            leaf.view.collapsedTasks.delete(newParent.lineIndex);
                        }
                    } else {
                        new obsidian.Notice('Не удалось переместить задачу');
                    }

                    this.close();
                    this.onSuccess();
                }));
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

class TaskTrackerSettingTab extends obsidian.PluginSettingTab {
    constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display() {
        const { containerEl } = this;
        containerEl.empty();
        containerEl.createEl('h2', { text: 'Настройки My Tasks' });

        new obsidian.Setting(containerEl)
            .setName('Мастер-файл заметок')
            .setDesc('Путь к файлу, где хранятся задачи (начните ввод для автопоиска по хранилищу)')
            .addText(text => {
                text.setValue(this.plugin.settings.masterFilePath)
                    .onChange(async (val) => {
                        this.plugin.settings.masterFilePath = val;
                        await this.plugin.saveSettings();
                    });
                new FileSuggest(this.app, text.inputEl);
            });

        new obsidian.Setting(containerEl)
            .setName('Горячая клавиша: Быстрое создание задачи')
            .setDesc('По умолчанию назначен хоткей Ctrl+Alt+T (Cmd+Option+T). Нажмите для переназначения в меню Obsidian.')
            .addButton(btn => btn
                .setButtonText('Настроить хоткей')
                .onClick(() => {
                    const settingModal = this.app.setting;
                    settingModal.open();
                    settingModal.openTabById('hotkeys');
                    const searchInput = settingModal.activeTab?.searchComponent;
                    if (searchInput) {
                        searchInput.setValue(`${this.plugin.manifest.name}: Быстрое создание задачи`);
                        searchInput.inputEl.dispatchEvent(new Event('input'));
                    }
                }));

        new obsidian.Setting(containerEl)
            .setName('Завершающий статус (Done)')
            .setDesc('Выберите статус, который отмечает задачу выполненной [x]')
            .addDropdown(dd => {
                this.plugin.settings.statuses.forEach(s => dd.addOption(s.id, s.label));
                dd.setValue(this.plugin.settings.doneStatusId);
                dd.onChange(async (val) => {
                    this.plugin.settings.doneStatusId = val;
                    await this.plugin.saveSettings();
                });
            });

        new obsidian.Setting(containerEl)
            .setName('Скрывать выполненные в разделе "Без даты"')
            .setDesc('Не отображать завершенные задачи в боковой панели незапланированных задач')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.hideDoneUnscheduled)
                .onChange(async (val) => {
                    this.plugin.settings.hideDoneUnscheduled = val;
                    await this.plugin.saveSettings();
                }));

        containerEl.createEl('h3', { text: 'Порядок и редактор статусов (Drag & Drop)' });

        let draggedIndex = null;
        const listContainer = containerEl.createDiv({ cls: 'tt-status-settings-list' });

        this.plugin.settings.statuses.forEach((status, idx) => {
            const item = listContainer.createDiv({ cls: 'tt-status-settings-item' });
            item.setAttribute('draggable', 'true');

            const dragSpan = item.createSpan({ cls: 'tt-drag-handle' });
            dragSpan.innerHTML = renderIcon('grip');

            const idInput = item.createEl('input', { type: 'text', value: status.id, placeholder: 'ID' });
            idInput.style.width = '80px';
            idInput.onchange = async (e) => {
                const oldId = status.id;
                const newId = e.target.value.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^\w_-]/g, '');
                status.id = newId;
                if (this.plugin.settings.doneStatusId === oldId) {
                    this.plugin.settings.doneStatusId = newId;
                }
                await this.plugin.saveSettings();
            };

            const labelInput = item.createEl('input', { type: 'text', value: status.label, placeholder: 'Название' });
            labelInput.style.width = '110px';
            labelInput.onchange = async (e) => {
                this.plugin.settings.statuses[idx].label = e.target.value;
                await this.plugin.saveSettings();
            };

            const isDoneCheckbox = item.createEl('input', { type: 'checkbox' });
            isDoneCheckbox.checked = (this.plugin.settings.doneStatusId === status.id);
            isDoneCheckbox.title = 'Установить как Done-статус';
            isDoneCheckbox.onchange = async () => {
                if (isDoneCheckbox.checked) {
                    this.plugin.settings.doneStatusId = status.id;
                } else if (this.plugin.settings.doneStatusId === status.id) {
                    this.plugin.settings.doneStatusId = '';
                }
                await this.plugin.saveSettings();
                this.display();
            };

            const colorWrap = item.createDiv({ cls: 'tt-status-color-wrap' });

            const textHexInput = colorWrap.createEl('input', { type: 'text', value: status.color, placeholder: '#HEX' });
            textHexInput.style.width = '75px';

            const colorWheelInput = colorWrap.createEl('input', { type: 'color', value: status.color });

            textHexInput.onchange = async (e) => {
                let val = e.target.value.trim();
                if (!val.startsWith('#')) val = '#' + val;
                status.color = val;
                colorWheelInput.value = val;
                await this.plugin.saveSettings();
            };

            colorWheelInput.onchange = async (e) => {
                const val = e.target.value;
                status.color = val;
                textHexInput.value = val;
                await this.plugin.saveSettings();
                this.display();
            };

            if (!status.isTemporary) {
                const delBtn = item.createEl('button', { cls: 'tt-icon-btn' });
                delBtn.innerHTML = renderIcon('trash');
                delBtn.onclick = () => {
                    new DeleteStatusConfirmModal(this.app, this.plugin, status, () => this.display()).open();
                };
            } else {
                const tempLabel = item.createSpan({ text: '[Временный]', cls: 'tt-temp-badge-inline' });
                tempLabel.title = 'Этот статус будет удален автоматически, когда вы переместите из него все задачи.';
            }

            item.addEventListener('dragstart', () => {
                draggedIndex = idx;
                item.style.opacity = '0.5';
            });

            item.addEventListener('dragend', () => {
                item.style.opacity = '1';
                draggedIndex = null;
            });

            item.addEventListener('dragover', (e) => {
                e.preventDefault();
            });

            item.addEventListener('drop', async (e) => {
                e.preventDefault();
                if (draggedIndex !== null && draggedIndex !== idx) {
                    const movedItem = this.plugin.settings.statuses.splice(draggedIndex, 1)[0];
                    this.plugin.settings.statuses.splice(idx, 0, movedItem);
                    await this.plugin.saveSettings();
                    this.display();
                }
            });
        });

        new obsidian.Setting(containerEl)
            .addButton(btn => btn.setButtonText('+ Добавить статус').onClick(async () => {
                this.plugin.settings.statuses.push({ id: `status_${Date.now()}`, label: 'Новый статус', color: '#56b6c2' });
                await this.plugin.saveSettings();
                this.display();
            }));
    }
}

class TaskTrackerPlugin extends obsidian.Plugin {
    async onload() {
        await this.loadSettings();

        obsidian.addIcon(PLUGIN_ICON_ID, PLUGIN_ICON_SVG);

        this.registerView(
            'custom-task-tracker-view',
            (leaf) => new TaskTrackerView(leaf, this)
        );

        this.addRibbonIcon(PLUGIN_ICON_ID, 'My Tasks', () => {
            this.activateView();
        });

        this.addCommand({
            id: 'open-task-tracker',
            name: 'Открыть My Tasks',
            callback: () => this.activateView()
        });

        this.addCommand({
            id: 'quick-add-task',
            name: 'Быстрое создание задачи',
            hotkeys: [
                {
                    modifiers: ['Mod', 'Alt'],
                    key: 't'
                }
            ],
            callback: () => {
                new AddTaskModal(this.app, this, () => {
                    const leaf = this.app.workspace.getLeavesOfType('custom-task-tracker-view')[0];
                    if (leaf && leaf.view instanceof TaskTrackerView) {
                        leaf.view.refresh();
                    }
                }).open();
            }
        });

        this.addSettingTab(new TaskTrackerSettingTab(this.app, this));
    }

    async activateView() {
        const { workspace } = this.app;
        let leaf = workspace.getLeavesOfType('custom-task-tracker-view')[0];
        if (!leaf) {
            leaf = workspace.getLeaf('tab');
            await leaf.setViewState({
                type: 'custom-task-tracker-view',
                active: true,
            });
        }
        workspace.revealLeaf(leaf);
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    saveSettings() {
        return this.saveData(this.settings);
    }
}

module.exports = TaskTrackerPlugin;