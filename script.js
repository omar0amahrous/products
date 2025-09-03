let products = [];
        let updateIndex = -1;
        let productIdCounter = 1;
        let deleteIndex = -1;

        const createForm = document.getElementById('createForm');
        const titleInput = document.getElementById('title');
        const priceInput = document.getElementById('price');
        const taxesInput = document.getElementById('taxes');
        const adsInput = document.getElementById('ads');
        const discountInput = document.getElementById('discount');
        const countInput = document.getElementById('count');
        const categoryInput = document.getElementById('category');
        const totalDisplay = document.getElementById('total');
        const createBtn = document.getElementById('createBtn');
        const productTableBody = document.getElementById('productTableBody');
        const removeAllBtn = document.getElementById('removeAllBtn');
        const searchInput = document.getElementById('searchInput');
        const searchBySelect = document.getElementById('searchBy');
        const modeToggleBtn = document.getElementById('modeToggleBtn');
        const deleteConfirmModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
        const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

        // Load products from localStorage on page load
        function loadProducts() {
            const savedProducts = localStorage.getItem('products');
            if (savedProducts) {
                products = JSON.parse(savedProducts);
                const maxId = Math.max(...products.map(p => p.id), 0);
                productIdCounter = maxId + 1;
            }
            renderTable();
        }

        // Save products to localStorage
        function saveProducts() {
            localStorage.setItem('products', JSON.stringify(products));
        }

        function toggleMode() {
            document.body.classList.toggle('dark-mode');
            const isDarkMode = document.body.classList.contains('dark-mode');
            const icon = modeToggleBtn.querySelector('i');
            icon.classList.toggle('fa-moon', !isDarkMode);
            icon.classList.toggle('fa-sun', isDarkMode);
            modeToggleBtn.firstChild.textContent = `Change Mode: `;
        }

        modeToggleBtn.addEventListener('click', toggleMode);

        function calculateTotal() {
            const price = parseFloat(priceInput.value) || 0;
            const taxes = parseFloat(taxesInput.value) || 0;
            const ads = parseFloat(adsInput.value) || 0;
            const discount = parseFloat(discountInput.value) || 0;

            const total = price + taxes + ads - discount;
            totalDisplay.textContent = `Total: ${total.toFixed(2)}`;
            totalDisplay.style.backgroundColor = price > 0 ? '#198754' : '#dc3545';
        }

        [priceInput, taxesInput, adsInput, discountInput].forEach(input => {
            input.addEventListener('input', calculateTotal);
        });

        function renderTable(filteredProducts = products) {
            productTableBody.innerHTML = '';
            filteredProducts.forEach((product, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${product.id}</td>
                    <td>${product.title}</td>
                    <td>${product.price}</td>
                    <td>${product.taxes}</td>
                    <td>${product.category}</td>
                    <td>${product.total.toFixed(2)}</td>
                    <td><button class="btn-update" onclick="updateProduct(${index})">Update</button></td>
                    <td><button class="btn-delete" onclick="showDeleteConfirmModal(${index})">Delete</button></td>
                `;
                productTableBody.appendChild(row);
            });
            removeAllBtn.textContent = `Remove All Products [${products.length}]`;
        }

        createForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const title = titleInput.value.trim();
            const price = parseFloat(priceInput.value) || 0;
            const taxes = parseFloat(taxesInput.value) || 0;
            const ads = parseFloat(adsInput.value) || 0;
            const discount = parseFloat(discountInput.value) || 0;
            const count = parseInt(countInput.value) || 1;
            const category = categoryInput.value.trim();
            const total = price + taxes + ads - discount;

            if (!title || price <= 0 || !category || count <= 0) {
                alert('Please fill in all required fields (Title, Price, Count, Category) correctly!');
                return;
            }

            if (updateIndex === -1) {
                for (let i = 0; i < count; i++) {
                    products.push({
                        id: productIdCounter++,
                        title,
                        price,
                        taxes,
                        category,
                        total
                    });
                }
            } else {
                products[updateIndex] = {
                    id: products[updateIndex].id,
                    title,
                    price,
                    taxes,
                    category,
                    total
                };
                updateIndex = -1;
                createBtn.textContent = 'Create';
            }

            createForm.reset();
            totalDisplay.textContent = 'Total: 0';
            totalDisplay.style.backgroundColor = '#dc3545';

            saveProducts();
            renderTable();
        });

        window.updateProduct = function (index) {
            const product = products[index];
            titleInput.value = product.title;
            priceInput.value = product.price;
            taxesInput.value = product.taxes;
            adsInput.value = 0;
            discountInput.value = 0;
            countInput.value = 1;
            categoryInput.value = product.category;
            calculateTotal();

            updateIndex = index;
            createBtn.textContent = 'Update';
        };

        window.showDeleteConfirmModal = function (index) {
            deleteIndex = index;
            deleteConfirmModal.show();
        };

        confirmDeleteBtn.addEventListener('click', () => {
            if (deleteIndex !== -1) {
                products.splice(deleteIndex, 1);
                saveProducts();
                renderTable();
                deleteConfirmModal.hide();
                deleteIndex = -1;
            }
        });

        removeAllBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete all products?')) {
                products = [];
                productIdCounter = 1;
                saveProducts();
                renderTable();
            }
        });

        searchInput.addEventListener('input', () => {
            const searchValue = searchInput.value.toLowerCase();
            const searchBy = searchBySelect.value.toLowerCase();
            const filteredProducts = products.filter(product =>
                product[searchBy].toString().toLowerCase().includes(searchValue)
            );
            renderTable(filteredProducts);
        });

        loadProducts();