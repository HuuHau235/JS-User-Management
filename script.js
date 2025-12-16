document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'https://jsonplaceholder.typicode.com/users';
    const userTableBody = document.getElementById('user-table-body');
    const modal = document.getElementById('user-modal');
    const addUserBtn = document.getElementById('add-user-btn');
    const closeBtn = modal.querySelector('.close-btn');
    const addUserForm = document.getElementById('add-user-form');
    const messageContainer = document.getElementById('message-container');
    const paginationContainer = document.getElementById('pagination-container');

    const modalTitle = document.getElementById('modal-title');
    const submitBtn = document.getElementById('submit-btn');
    const userIdInput = document.getElementById('user-id');
    
    const formInputs = {
        name: document.getElementById('name'),
        username: document.getElementById('username'),
        email: document.getElementById('email'),
        phone: document.getElementById('phone'),
        website: document.getElementById('website'),
    };

    let allUsers = [];
    const USERS_PER_PAGE = 7;
    let currentPage = 1;

    const STORAGE_KEY = 'user_management_data';

    function loadUsersFromStorage() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }

    function saveUsersToStorage(users) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    }
    
    function getNextId(users) {
        if (users.length === 0) return 1;
        const maxId = users.reduce((max, user) => Math.max(max, user.id), 0);
        return maxId + 1;
    }

    function showMessage(message, type) {
        messageContainer.textContent = message;
        messageContainer.className = `message-container message-${type}`;
        messageContainer.style.display = 'block';

        if (type === 'success') {
            setTimeout(() => {
                messageContainer.style.display = 'none';
            }, 5000);
        }
    }

    function hideMessage() {
        messageContainer.style.display = 'none';
    }

    function renderCurrentPageUsers(users) {
        userTableBody.innerHTML = ''; 
        if (users.length === 0) {
             userTableBody.innerHTML = '<tr><td colspan="7" class="loading-row">Không có người dùng nào để hiển thị.</td></tr>';
             return;
        }

        users.forEach(user => {
            const row = userTableBody.insertRow();
            
            const idCell = row.insertCell(0);
            idCell.textContent = user.id;
            idCell.setAttribute('data-id', user.id); 

            row.insertCell(1).textContent = user.name;
            row.insertCell(2).textContent = user.username;
            row.insertCell(3).textContent = user.email;
            row.insertCell(4).textContent = user.phone;
            row.insertCell(5).textContent = user.website;

            const actionCell = row.insertCell(6);
            actionCell.className = 'action-buttons'; 
            actionCell.innerHTML = `
                <button class="btn btn-edit" data-id="${user.id}">Edit</button>
                <button class="btn btn-delete" data-id="${user.id}">Delete</button>
            `;
        });
    }

    function displayUsersOnPage() {
        const startIndex = (currentPage - 1) * USERS_PER_PAGE;
        const endIndex = startIndex + USERS_PER_PAGE;
        const usersToDisplay = allUsers.slice(startIndex, endIndex);
        renderCurrentPageUsers(usersToDisplay);
        renderPagination();
    }

    function goToPage(pageNum) {
        const totalPages = Math.ceil(allUsers.length / USERS_PER_PAGE);
        if (pageNum >= 1 && pageNum <= totalPages) {
            currentPage = pageNum;
            displayUsersOnPage();
        }
    }

    function renderPagination() {
        paginationContainer.innerHTML = '';
        const totalUsers = allUsers.length;
        const totalPages = Math.ceil(totalUsers / USERS_PER_PAGE);

        if (totalPages <= 1) return;

        const prevBtn = createPaginationButton('« Trước', currentPage - 1, currentPage === 1);
        paginationContainer.appendChild(prevBtn);

        for (let i = 1; i <= totalPages; i++) {
            const btn = createPaginationButton(i, i, i === currentPage);
            paginationContainer.appendChild(btn);
        }

        const nextBtn = createPaginationButton('Sau »', currentPage + 1, currentPage === totalPages);
        paginationContainer.appendChild(nextBtn);
    }

    function createPaginationButton(text, pageNum, isActive, isDisabled = false) {
        const button = document.createElement('button');
        button.textContent = text;
        button.classList.add('pagination-btn');
        button.dataset.page = pageNum;

        if (isActive) {
            button.classList.add('active');
            button.disabled = true;
        }
        if (isDisabled || pageNum < 1 || pageNum > Math.ceil(allUsers.length / USERS_PER_PAGE)) {
            button.disabled = true;
        }

        button.addEventListener('click', () => goToPage(pageNum));
        return button;
    }


    async function fetchUsers() {
        hideMessage();
        userTableBody.innerHTML = '<tr><td colspan="7" class="loading-row">Loading data...</td></tr>';
        
        allUsers = loadUsersFromStorage();

        if (allUsers.length === 0) {
            try {
                const response = await fetch(API_URL);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const users = await response.json();
                
                allUsers = users.map(user => ({
                    id: user.id,
                    name: user.name,
                    username: user.username,
                    email: user.email,
                    phone: user.phone,
                    website: user.website,
                }));
                
                saveUsersToStorage(allUsers);
                showMessage('Tải dữ liệu người dùng thành công.', 'success');

            } catch (error) {
                console.error('Lỗi khi tải dữ liệu người dùng:', error);
                userTableBody.innerHTML = '<tr><td colspan="7" class="loading-row error">Tải dữ liệu thất bại.</td></tr>';
                showMessage('Tải dữ liệu thất bại! Vui lòng thử lại sau.', 'error');
                return;
            }
        } else {
            showMessage('Tải dữ liệu thành công.', 'success');
        }
        
        currentPage = 1;
        displayUsersOnPage();
    }


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const urlRegex = /^(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})$/;
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;

    function validateForm(data) {
        let isValid = true;
        document.querySelectorAll('.error-text').forEach(el => el.textContent = '');
        if (!data.get('name').trim()) {
            document.getElementById('error-name').textContent = 'Tên không được để trống.';
            isValid = false;
        }
        if (data.get('username').length < 3) {
            document.getElementById('error-username').textContent = 'Username tối thiểu 3 ký tự.';
            isValid = false;
        }
        if (!emailRegex.test(data.get('email'))) {
            document.getElementById('error-email').textContent = 'Email không đúng định dạng.';
            isValid = false;
        }
        const phone = data.get('phone').trim();
        if (phone && !phoneRegex.test(phone)) {
            document.getElementById('error-phone').textContent = 'Số điện thoại không hợp lệ.';
            isValid = false;
        }
        const website = data.get('website').trim();
        if (website && !urlRegex.test(website)) {
            document.getElementById('error-website').textContent = 'Website không đúng định dạng URL.';
            isValid = false;
        }
        return isValid;
    }

    async function handleAddOrUpdateUser(e) {
        e.preventDefault();
        hideMessage();

        const formData = new FormData(addUserForm);
        const userId = formData.get('id');
        const isEditing = !!userId;
        
        if (!validateForm(formData)) {
            showMessage('Vui lòng kiểm tra lại dữ liệu đầu vào.', 'error');
            return;
        }

        const userPayload = {
            name: formData.get('name'),
            username: formData.get('username'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            website: formData.get('website'),
        };
        
        submitBtn.textContent = isEditing ? 'Đang cập nhật...' : 'Đang gửi...';
        submitBtn.disabled = true;

        try {
            if (isEditing) {
                const idToUpdate = parseInt(userId);
                const index = allUsers.findIndex(u => u.id === idToUpdate);
                if (index !== -1) {
                    allUsers[index] = { ...allUsers[index], ...userPayload };
                }
                showMessage(`Cập nhật người dùng ID ${idToUpdate} thành công!`, 'success');

            } else {
                const newId = getNextId(allUsers);
                const newUserData = { ...userPayload, id: newId };
                allUsers.unshift(newUserData);
                currentPage = 1;
                showMessage(`Thêm người dùng **${newUserData.name}** thành công! (ID: ${newId})`, 'success');
            }
            
            saveUsersToStorage(allUsers);
            displayUsersOnPage();

            modal.style.display = 'none';
            addUserForm.reset();
            userIdInput.value = ''; 
            
        } catch (error) {
            console.error(`Lỗi khi ${isEditing ? 'cập nhật' : 'thêm'} người dùng:`, error);
            showMessage(`Thao tác ${isEditing ? 'cập nhật' : 'thêm'} thất bại. Vui lòng kiểm tra console.`, 'error');
        } finally {
            submitBtn.textContent = isEditing ? 'Lưu thay đổi' : 'Thêm User';
            submitBtn.disabled = false;
        }
    }

    async function handleEditUser(userId) {
        hideMessage();
        
        try {
            const idToFind = parseInt(userId);
            const userToEdit = allUsers.find(u => u.id === idToFind); 

            if (!userToEdit) {
                 throw new Error(`Không tìm thấy user ID ${userId}`);
            }
            
            userIdInput.value = userToEdit.id;
            formInputs.name.value = userToEdit.name;
            formInputs.username.value = userToEdit.username;
            formInputs.email.value = userToEdit.email;
            formInputs.phone.value = userToEdit.phone;
            formInputs.website.value = userToEdit.website;
            
            modalTitle.textContent = `Sửa Người Dùng ID ${userToEdit.id}`;
            submitBtn.textContent = 'Lưu thay đổi';
            
            document.querySelectorAll('.error-text').forEach(el => el.textContent = ''); 
            modal.style.display = 'block';

        } catch (error) {
            console.error('Lỗi khi tải dữ liệu người dùng để sửa:', error);
            showMessage(`Không thể tải dữ liệu User ID ${userId} để sửa.`, 'error');
        }
    }
    
    async function handleDeleteUser(userId, rowElement) {
        hideMessage();
        
        if (!confirm(`Bạn có chắc chắn muốn xóa người dùng có ID ${userId} không?`)) {
            return;
        }
        
        const deleteBtn = rowElement.querySelector(`.btn-delete[data-id="${userId}"]`);
        deleteBtn.disabled = true;
        deleteBtn.textContent = 'Đang xóa...';
        
        try {
            const idToDelete = parseInt(userId);
            
            allUsers = allUsers.filter(user => user.id !== idToDelete);
            
            saveUsersToStorage(allUsers);

            const totalPages = Math.ceil(allUsers.length / USERS_PER_PAGE);
            if (currentPage > totalPages && totalPages > 0) {
                currentPage = totalPages;
            } else if (allUsers.length === 0) {
                 currentPage = 1;
            }
            
            displayUsersOnPage();
            
            showMessage(`Xóa người dùng ID ${userId} thành công.`, 'success');

        } catch (error) {
            console.error('Lỗi khi xóa người dùng:', error);
            showMessage(`Xóa người dùng ID ${userId} thất bại. Vui lòng kiểm tra console.`, 'error');
        }
    }


    addUserBtn.addEventListener('click', () => {
        addUserForm.reset(); 
        userIdInput.value = ''; 
        modalTitle.textContent = 'Thêm Người Dùng Mới';
        submitBtn.textContent = 'Thêm User';
        document.querySelectorAll('.error-text').forEach(el => el.textContent = '');
        hideMessage(); 
        modal.style.display = 'block';
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    addUserForm.addEventListener('submit', handleAddOrUpdateUser);
    
    userTableBody.addEventListener('click', (e) => {
        const target = e.target;
        const userId = target.dataset.id;
        
        if (!userId) return;

        if (target.classList.contains('btn-delete')) {
            const rowElement = target.closest('tr'); 
            handleDeleteUser(userId, rowElement);
        } else if (target.classList.contains('btn-edit')) {
            handleEditUser(userId); 
        }
    });

    fetchUsers(); 
});