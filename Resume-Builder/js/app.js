// Main JavaScript for handling form interactions and live preview

document.addEventListener('DOMContentLoaded', () => {

    initAccordion();
    initLivePreview();
    initDynamicLists();
    initSkills();

    // Load from local storage
    loadFromLocalStorage();

    // Auto-save logic
    const allInputs = document.querySelectorAll('input, textarea, select');
    allInputs.forEach(input => {
        input.addEventListener('input', saveToLocalStorage);
    });
});

/* =========================================
   1. UI Interactions (Accordion)
   ========================================= */
function initAccordion() {
    const accordions = document.querySelectorAll('.accordion-header');

    accordions.forEach(header => {
        header.addEventListener('click', function () {
            const item = this.parentElement;
            item.classList.toggle('active');
        });
    });
}

/* =========================================
   2. Live Preview Sync (Two-Way Binding logic)
   ========================================= */
function initLivePreview() {
    // Select all inputs that have a data-preview attribute
    const previewInputs = document.querySelectorAll('input[data-preview], textarea[data-preview]');

    previewInputs.forEach(input => {
        const targetId = input.getAttribute('data-preview');
        const targetElement = document.getElementById(targetId);

        // Initial sync if data exists in input
        if (input.value && targetElement) {
            targetElement.textContent = input.value;
        }

        // Listen for input events
        input.addEventListener('input', (e) => {
            if (targetElement) {
                targetElement.textContent = e.target.value || getPlaceholderText(targetId);
            }
        });
    });
}

function getPlaceholderText(id) {
    const defaultPlaceholderMap = {
        'preview-firstname': 'John',
        'preview-lastname': 'Doe',
        'preview-title': 'Senior Software Engineer',
        'preview-email': 'john@example.com',
        'preview-phone': '+1 234 567 8900',
        'preview-location': 'New York, NY',
        'preview-website': 'linkedin.com/in/johndoe',
        'preview-summary': 'Professional summary goes here...'
    };
    return defaultPlaceholderMap[id] || '';
}

/* =========================================
   3. Dynamic Lists (Experience & Education)
   ========================================= */
function initDynamicLists() {

    // -- Experience --
    const addExpBtn = document.getElementById('add-experience');
    const expContainer = document.getElementById('experience-container');
    const previewExpList = document.getElementById('preview-experience-list');

    // Make expIdCounter global for local storage restoring
    window.expIdCounter = 0;

    addExpBtn.addEventListener('click', () => {
        window.expIdCounter++;
        const id = `exp-${window.expIdCounter}`;

        // 1. Render Editor HTML
        const editorHtml = `
            <div class="dynamic-item" id="editor-${id}">
                <div class="dynamic-item-header">
                    <span>Experience ${window.expIdCounter}</span>
                    <button class="btn btn-danger btn-remove" onclick="removeDynamicItem('${id}', 'exp')"><i class='bx bx-trash'></i></button>
                </div>
                <div class="form-group row">
                    <div class="col">
                        <label>Job Title</label>
                        <input type="text" id="${id}-title" oninput="updatePreviewList('${id}', 'exp'); saveToLocalStorage();" placeholder="Software Engineer">
                    </div>
                    <div class="col">
                        <label>Company</label>
                        <input type="text" id="${id}-company" oninput="updatePreviewList('${id}', 'exp'); saveToLocalStorage();" placeholder="Tech Corp">
                    </div>
                </div>
                <div class="form-group row">
                    <div class="col">
                        <label>Start Date</label>
                        <input type="month" id="${id}-start" oninput="updatePreviewList('${id}', 'exp'); saveToLocalStorage();">
                    </div>
                    <div class="col">
                        <label>End Date</label>
                        <input type="month" id="${id}-end" oninput="updatePreviewList('${id}', 'exp'); saveToLocalStorage();">
                    </div>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="${id}-desc" rows="3" oninput="updatePreviewList('${id}', 'exp'); saveToLocalStorage();" placeholder="Developed new features..."></textarea>
                </div>
            </div>
        `;
        expContainer.insertAdjacentHTML('beforeend', editorHtml);

        // 2. Render Preview HTML stub
        const previewHtml = `<div class="r-item" id="prev-${id}"></div>`;
        previewExpList.insertAdjacentHTML('beforeend', previewHtml);

        // Focus first input
        document.getElementById(`${id}-title`).focus();
        saveToLocalStorage();
    });


    // -- Education --
    const addEduBtn = document.getElementById('add-education');
    const eduContainer = document.getElementById('education-container');
    const previewEduList = document.getElementById('preview-education-list');

    window.eduIdCounter = 0;

    addEduBtn.addEventListener('click', () => {
        window.eduIdCounter++;
        const id = `edu-${window.eduIdCounter}`;

        const editorHtml = `
            <div class="dynamic-item" id="editor-${id}">
                <div class="dynamic-item-header">
                    <span>Education ${window.eduIdCounter}</span>
                    <button class="btn btn-danger btn-remove" onclick="removeDynamicItem('${id}', 'edu')"><i class='bx bx-trash'></i></button>
                </div>
                <div class="form-group row">
                    <div class="col">
                        <label>Degree</label>
                        <input type="text" id="${id}-degree" oninput="updatePreviewList('${id}', 'edu'); saveToLocalStorage();" placeholder="B.S. Computer Science">
                    </div>
                    <div class="col">
                        <label>School</label>
                        <input type="text" id="${id}-school" oninput="updatePreviewList('${id}', 'edu'); saveToLocalStorage();" placeholder="University Name">
                    </div>
                </div>
                <div class="form-group row">
                    <div class="col">
                        <label>Graduation Year</label>
                        <input type="text" id="${id}-year" oninput="updatePreviewList('${id}', 'edu'); saveToLocalStorage();" placeholder="2024">
                    </div>
                </div>
            </div>
        `;
        eduContainer.insertAdjacentHTML('beforeend', editorHtml);

        const previewHtml = `<div class="r-item" id="prev-${id}"></div>`;
        previewEduList.insertAdjacentHTML('beforeend', previewHtml);
        saveToLocalStorage();
    });
}

// Global functions for dynamic fields
window.updatePreviewList = function (id, type) {
    const prevItem = document.getElementById(`prev-${id}`);
    if (!prevItem) return;

    if (type === 'exp') {
        const title = document.getElementById(`${id}-title`).value || 'Job Title';
        const company = document.getElementById(`${id}-company`).value || 'Company Name';
        const start = document.getElementById(`${id}-start`).value || 'Start';
        const end = document.getElementById(`${id}-end`).value || 'End';
        const desc = document.getElementById(`${id}-desc`).value || '';

        prevItem.innerHTML = `
            <div class="r-item-header">
                <div class="r-item-title">${title} <span class="r-item-subtitle">at ${company}</span></div>
                <div class="r-item-date">${start} - ${end}</div>
            </div>
            <div class="r-item-desc">${desc.replace(/\\n/g, '<br>')}</div>
        `;
    } else if (type === 'edu') {
        const degree = document.getElementById(`${id}-degree`).value || 'Degree';
        const school = document.getElementById(`${id}-school`).value || 'School/University';
        const year = document.getElementById(`${id}-year`).value || 'Year';

        prevItem.innerHTML = `
            <div class="r-item-header">
                <div class="r-item-title">${degree}</div>
                <div class="r-item-date">${year}</div>
            </div>
            <div class="r-item-subtitle">${school}</div>
        `;
    }
}

window.removeDynamicItem = function (id, type) {
    const editorEl = document.getElementById(`editor-${id}`);
    const prevEl = document.getElementById(`prev-${id}`);

    if (editorEl) editorEl.remove();
    if (prevEl) prevEl.remove();
    saveToLocalStorage();
}

/* =========================================
   4. Skills Input (Tags)
   ========================================= */
function initSkills() {
    const skillsInput = document.getElementById('skills-input');
    const tagsContainer = document.getElementById('skills-tags-container');
    const previewSkillsList = document.getElementById('preview-skills-list');

    // We will initialize with some default tags matching the HTML placeholder
    window.skillsArray = ['JavaScript', 'React', 'Node.js', 'HTML/CSS'];

    window.renderSkills = function () {
        // Render Editor Tags
        tagsContainer.innerHTML = '';
        window.skillsArray.forEach((skill, index) => {
            const tag = document.createElement('span');
            tag.className = 'skill-tag';
            tag.innerHTML = `${skill} <i class='bx bx-x' onclick="removeSkill(${index})"></i>`;
            tagsContainer.appendChild(tag);
        });

        // Render Preview List
        previewSkillsList.innerHTML = '';
        window.skillsArray.forEach(skill => {
            const li = document.createElement('li');
            li.textContent = skill;
            previewSkillsList.appendChild(li);
        });
        saveToLocalStorage();
    }

    // Initial render
    window.renderSkills();

    // Global func to remove
    window.removeSkill = function (index) {
        window.skillsArray.splice(index, 1);
        window.renderSkills();
    };

    // Add skill on Enter or Comma
    skillsInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const val = skillsInput.value.trim();
            if (val && !window.skillsArray.includes(val)) {
                window.skillsArray.push(val);
                window.renderSkills();
            }
            skillsInput.value = '';
        }
    });
}

/* =========================================
   5. Local Storage (Persistence)
   ========================================= */
function saveToLocalStorage() {
    const dataToSave = {};

    // Standard static inputs
    const inputsToSave = [
        'firstName', 'lastName', 'jobTitle', 'email', 'phone', 'location', 'website', 'summary',
        'theme-select'
    ];
    inputsToSave.forEach(id => {
        const el = document.getElementById(id);
        if (el) dataToSave[id] = el.value;
    });

    // Experience Data
    dataToSave.experience = [];
    for (let i = 1; i <= window.expIdCounter; i++) {
        const id = `exp-${i}`;
        if (document.getElementById(`editor-${id}`)) {
            dataToSave.experience.push({
                title: document.getElementById(`${id}-title`).value,
                company: document.getElementById(`${id}-company`).value,
                start: document.getElementById(`${id}-start`).value,
                end: document.getElementById(`${id}-end`).value,
                desc: document.getElementById(`${id}-desc`).value,
            });
        }
    }

    // Education Data
    dataToSave.education = [];
    for (let i = 1; i <= window.eduIdCounter; i++) {
        const id = `edu-${i}`;
        if (document.getElementById(`editor-${id}`)) {
            dataToSave.education.push({
                degree: document.getElementById(`${id}-degree`).value,
                school: document.getElementById(`${id}-school`).value,
                year: document.getElementById(`${id}-year`).value,
            });
        }
    }

    // Skills
    dataToSave.skills = window.skillsArray;

    localStorage.setItem('resumeBuilderData', JSON.stringify(dataToSave));
}

function loadFromLocalStorage() {
    const savedDataStr = localStorage.getItem('resumeBuilderData');
    if (!savedDataStr) return;

    try {
        const data = JSON.parse(savedDataStr);

        // Standard text inputs
        const staticInputs = [
            'firstName', 'lastName', 'jobTitle', 'email', 'phone', 'location', 'website', 'summary'
        ];
        staticInputs.forEach(id => {
            const el = document.getElementById(id);
            if (el && data[id]) {
                el.value = data[id];
                // Manually trigger input to update preview
                el.dispatchEvent(new Event('input'));
            }
        });

        // Theme Select
        if (data['theme-select']) {
            const themeSelect = document.getElementById('theme-select');
            if (themeSelect) {
                themeSelect.value = data['theme-select'];
                themeSelect.dispatchEvent(new Event('change'));
            }
        }

        // Setup Experience
        if (data.experience && data.experience.length > 0) {
            const addExpBtn = document.getElementById('add-experience');
            data.experience.forEach(exp => {
                addExpBtn.click(); // Trigger generation
                const id = `exp-${window.expIdCounter}`;
                document.getElementById(`${id}-title`).value = exp.title || '';
                document.getElementById(`${id}-company`).value = exp.company || '';
                document.getElementById(`${id}-start`).value = exp.start || '';
                document.getElementById(`${id}-end`).value = exp.end || '';
                document.getElementById(`${id}-desc`).value = exp.desc || '';
                window.updatePreviewList(id, 'exp');
            });
        }

        // Setup Education
        if (data.education && data.education.length > 0) {
            const addEduBtn = document.getElementById('add-education');
            data.education.forEach(edu => {
                addEduBtn.click(); // Trigger generation
                const id = `edu-${window.eduIdCounter}`;
                document.getElementById(`${id}-degree`).value = edu.degree || '';
                document.getElementById(`${id}-school`).value = edu.school || '';
                document.getElementById(`${id}-year`).value = edu.year || '';
                window.updatePreviewList(id, 'edu');
            });
        }

        // Skills
        if (data.skills && Array.isArray(data.skills)) {
            window.skillsArray = data.skills;
            window.renderSkills();
        }

    } catch (err) {
        console.error("Error parsing local storage data", err);
    }
}
