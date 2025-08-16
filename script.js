// متغيرات عامة
let lists = [];
let currentListId = null;
let currentImageData = null;

// عناصر DOM
const addListBtn = document.getElementById('addListBtn');
const addListForm = document.getElementById('addListForm');
const listNameInput = document.getElementById('listNameInput');
const confirmAddList = document.getElementById('confirmAddList');
const cancelAddList = document.getElementById('cancelAddList');
const listsContainer = document.getElementById('listsContainer');
const welcomeScreen = document.getElementById('welcomeScreen');
const listView = document.getElementById('listView');
const currentListTitle = document.getElementById('currentListTitle');
const addItemBtn = document.getElementById('addItemBtn');
const addFirstItemBtn = document.getElementById('addFirstItemBtn');
const emptyListMessage = document.getElementById('emptyListMessage');
const itemsGrid = document.getElementById('itemsGrid');
const addItemModal = document.getElementById('addItemModal');
const modalOverlay = document.getElementById('modalOverlay');
const closeModal = document.getElementById('closeModal');
const uploadImageBtn = document.getElementById('uploadImageBtn');
const imageInput = document.getElementById('imageInput');
const imagePreview = document.getElementById('imagePreview');
const previewImg = document.getElementById('previewImg');
const itemNameInput = document.getElementById('itemNameInput');
const confirmAddItem = document.getElementById('confirmAddItem');
const cancelAddItem = document.getElementById('cancelAddItem');

// تحميل البيانات من localStorage عند بدء التطبيق
function loadData() {
    const savedLists = localStorage.getItem('wishlist-lists');
    const savedCurrentListId = localStorage.getItem('wishlist-current-list');
    
    if (savedLists) {
        lists = JSON.parse(savedLists);
        renderLists();
        
        if (savedCurrentListId && lists.find(list => list.id === savedCurrentListId)) {
            selectList(savedCurrentListId);
        }
    }
}

// حفظ البيانات في localStorage
function saveData() {
    localStorage.setItem('wishlist-lists', JSON.stringify(lists));
    if (currentListId) {
        localStorage.setItem('wishlist-current-list', currentListId);
    }
}

// إنشاء معرف فريد
function generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

// عرض القوائم في القائمة الجانبية
function renderLists() {
    listsContainer.innerHTML = '';
    
    lists.forEach(list => {
        const listElement = document.createElement('div');
        listElement.className = `list-item ${list.id === currentListId ? 'active' : ''}`;
        listElement.innerHTML = `
            <div class="list-info">
                <span class="list-icon">📋</span>
                <span class="list-name">${list.name}</span>
            </div>
            <div class="list-actions">
                <span class="item-count">${list.items.length}</span>
                <button class="delete-list-btn" onclick="deleteList('${list.id}')" title="حذف القائمة">✕</button>
            </div>
        `;
        
        listElement.addEventListener('click', (e) => {
            if (!e.target.classList.contains('delete-list-btn')) {
                selectList(list.id);
            }
        });
        
        listsContainer.appendChild(listElement);
    });
}

// اختيار قائمة
function selectList(listId) {
    currentListId = listId;
    const list = lists.find(l => l.id === listId);
    
    if (list) {
        welcomeScreen.classList.add('hidden');
        listView.classList.remove('hidden');
        currentListTitle.textContent = list.name;
        
        renderItems(list);
        renderLists(); // لتحديث الحالة النشطة
        saveData();
    }
}

// عرض العناصر في القائمة
function renderItems(list) {
    if (list.items.length === 0) {
        emptyListMessage.classList.remove('hidden');
        itemsGrid.classList.add('hidden');
        addItemBtn.classList.add('hidden');
        document.getElementById('emptyListTitle').textContent = list.name;
    } else {
        emptyListMessage.classList.add('hidden');
        itemsGrid.classList.remove('hidden');
        addItemBtn.classList.remove('hidden');
        
        itemsGrid.innerHTML = '';
        list.items.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'item-card fade-in';
            itemElement.innerHTML = `
                <button class="delete-item-btn" onclick="deleteItem('${list.id}', '${item.id}')" title="حذف العنصر">✕</button>
                <div class="item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="item-name">${item.name}</div>
            `;
            
            itemsGrid.appendChild(itemElement);
        });
    }
}

// إضافة قائمة جديدة
function showAddListForm() {
    addListBtn.classList.add('hidden');
    addListForm.classList.remove('hidden');
    listNameInput.focus();
}

function hideAddListForm() {
    addListBtn.classList.remove('hidden');
    addListForm.classList.add('hidden');
    listNameInput.value = '';
}

function addNewList() {
    const name = listNameInput.value.trim();
    if (name) {
        const newList = {
            id: generateId(),
            name: name,
            items: []
        };
        
        lists.push(newList);
        hideAddListForm();
        renderLists();
        selectList(newList.id);
        saveData();
    }
}

// حذف قائمة
function deleteList(listId) {
    if (confirm('هل أنت متأكد من حذف هذه القائمة؟')) {
        lists = lists.filter(list => list.id !== listId);
        
        if (currentListId === listId) {
            currentListId = null;
            welcomeScreen.classList.remove('hidden');
            listView.classList.add('hidden');
        }
        
        renderLists();
        saveData();
    }
}

// إظهار نموذج إضافة عنصر
function showAddItemModal() {
    addItemModal.classList.remove('hidden');
    modalOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    itemNameInput.focus();
}

// إخفاء نموذج إضافة عنصر
function hideAddItemModal() {
    addItemModal.classList.add('hidden');
    modalOverlay.classList.add('hidden');
    document.body.style.overflow = 'auto';
    
    // إعادة تعيين النموذج
    itemNameInput.value = '';
    currentImageData = null;
    imagePreview.classList.add('hidden');
    previewImg.src = '';
    updateAddItemButton();
}

// تحديث حالة زر إضافة العنصر
function updateAddItemButton() {
    const hasName = itemNameInput.value.trim().length > 0;
    const hasImage = currentImageData !== null;
    
    confirmAddItem.disabled = !(hasName && hasImage);
}

// رفع صورة
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            currentImageData = e.target.result;
            previewImg.src = currentImageData;
            imagePreview.classList.remove('hidden');
            updateAddItemButton();
        };
        reader.readAsDataURL(file);
    }
}

// إضافة عنصر جديد
function addNewItem() {
    const name = itemNameInput.value.trim();
    
    if (name && currentImageData && currentListId) {
        const list = lists.find(l => l.id === currentListId);
        if (list) {
            const newItem = {
                id: generateId(),
                name: name,
                image: currentImageData
            };
            
            list.items.push(newItem);
            hideAddItemModal();
            renderItems(list);
            renderLists(); // لتحديث عدد العناصر
            saveData();
        }
    }
}

// حذف عنصر
function deleteItem(listId, itemId) {
    if (confirm('هل أنت متأكد من حذف هذا العنصر؟')) {
        const list = lists.find(l => l.id === listId);
        if (list) {
            list.items = list.items.filter(item => item.id !== itemId);
            renderItems(list);
            renderLists(); // لتحديث عدد العناصر
            saveData();
        }
    }
}

// مستمعي الأحداث
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    
    // أحداث إضافة قائمة
    addListBtn.addEventListener('click', showAddListForm);
    confirmAddList.addEventListener('click', addNewList);
    cancelAddList.addEventListener('click', hideAddListForm);
    
    listNameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addNewList();
        } else if (e.key === 'Escape') {
            hideAddListForm();
        }
    });
    
    // أحداث إضافة عنصر
    addItemBtn.addEventListener('click', showAddItemModal);
    addFirstItemBtn.addEventListener('click', showAddItemModal);
    closeModal.addEventListener('click', hideAddItemModal);
    modalOverlay.addEventListener('click', hideAddItemModal);
    confirmAddItem.addEventListener('click', addNewItem);
    cancelAddItem.addEventListener('click', hideAddItemModal);
    
    // أحداث رفع الصورة
    uploadImageBtn.addEventListener('click', function() {
        imageInput.click();
    });
    imageInput.addEventListener('change', handleImageUpload);
    
    // تحديث زر التأكيد عند كتابة الاسم
    itemNameInput.addEventListener('input', updateAddItemButton);
    
    itemNameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !confirmAddItem.disabled) {
            addNewItem();
        } else if (e.key === 'Escape') {
            hideAddItemModal();
        }
    });
    
    // منع إغلاق النموذج عند النقر داخله
    document.querySelector('.modal-content').addEventListener('click', function(e) {
        e.stopPropagation();
    });
});

// وظائف مساعدة للوصول العام
window.deleteList = deleteList;
window.deleteItem = deleteItem;

