/* =====================================================
   MERCADO SAAS
   SISTEMA FRONTEND
===================================================== */


/* =====================================================
   PRODUTOS
===================================================== */

let products = [

    {
        id: 1,
        name: "Arroz 5kg",
        category: "Alimentos",
        price: 24.90,
        stock: 30,
        icon: "🍚"
    },

    {
        id: 2,
        name: "Feijão 1kg",
        category: "Alimentos",
        price: 8.90,
        stock: 25,
        icon: "🫘"
    },

    {
        id: 3,
        name: "Açúcar 1kg",
        category: "Alimentos",
        price: 4.99,
        stock: 40,
        icon: "🧂"
    },

    {
        id: 4,
        name: "Refrigerante 2L",
        category: "Bebidas",
        price: 8.49,
        stock: 20,
        icon: "🥤"
    },

    {
        id: 5,
        name: "Suco 1L",
        category: "Bebidas",
        price: 6.99,
        stock: 18,
        icon: "🧃"
    },

    {
        id: 6,
        name: "Detergente",
        category: "Limpeza",
        price: 2.99,
        stock: 50,
        icon: "🧴"
    },

    {
        id: 7,
        name: "Sabão em pó",
        category: "Limpeza",
        price: 14.90,
        stock: 22,
        icon: "🧼"
    },

    {
        id: 8,
        name: "Shampoo",
        category: "Higiene",
        price: 12.90,
        stock: 16,
        icon: "🧴"
    },

    {
        id: 9,
        name: "Papel higiênico",
        category: "Higiene",
        price: 18.90,
        stock: 35,
        icon: "🧻"
    },

    {
        id: 10,
        event.preventDefault();

        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;

        fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        .then(async res => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showToast(data.message || 'Erro no login.');
                return;
            }

            currentUser = data.user;
            authToken = data.token;
            saveUser();

            closeModal();
            updateLoginButton();
            showToast('Login realizado com sucesso.');

            if (currentUser.role === 'manager') {
                setTimeout(openAdmin, 300);
            }
        })
        .catch(err => {
            console.error(err);
            showToast('Erro no login.');
        });
        renderProducts();
    } catch (error) {
        console.error(error);
        showToast("Não foi possível carregar os produtos.");
    }
}

async function fetchUserOrders() {
    if (!currentUser) {
        orders = [];
        return [];
    }

    try {
        const headers = {};
        if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

        const response = await fetch(
            `${API_BASE}/orders?email=${encodeURIComponent(currentUser.email)}`,
            { headers }
        );

        if (!response.ok) {
            throw new Error("Falha ao carregar pedidos");
        }

        orders = await response.json();
        return orders;
    } catch (error) {
        console.error(error);
        showToast("Não foi possível carregar seus pedidos.");
        return [];
    }
}

async function fetchAdminOverview() {
    try {
        const headers = {};
        if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

        const response = await fetch(`${API_BASE}/admin/overview`, { headers });
        if (!response.ok) {
            throw new Error("Falha ao carregar dados do admin");
        }
        return await response.json();
    } catch (error) {
        console.error(error);
        showToast("Não foi possível carregar o painel do gerente.");
        return null;
    }
}

async function submitOrder(orderPayload) {
    try {
        const headers = {
            "Content-Type": "application/json"
        };
        if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

        const response = await fetch(`${API_BASE}/orders`, {
            method: "POST",
            headers,
            body: JSON.stringify(orderPayload)
        });

        if (!response.ok) {
            throw new Error("Falha ao salvar pedido");
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        showToast("Não foi possível finalizar o pedido.");
        return null;
    }
}


/* =====================================================
   FORMATAÇÃO
===================================================== */

function money(value) {

    return new Intl.NumberFormat(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    ).format(value);

}


/* =====================================================
   INICIALIZAÇÃO
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        await loadProducts();

        await renderOrders();

        updateCart();

        updateLoginButton();

    }
);


/* =====================================================
   NAVEGAÇÃO
===================================================== */

function showPage(page) {

    event.preventDefault();

    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;
    const address = document.getElementById("register-address").value;

    fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, address })
    })
    .then(async res => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            showToast(data.message || 'Erro ao criar conta.');
            return;
        }

        currentUser = data.user;
        authToken = data.token;
        saveUser();

        closeModal();
        updateLoginButton();
        showToast('Conta criada com sucesso!');
    })
    .catch(err => {
        console.error(err);
        showToast('Erro ao criar conta.');
    });
/* =====================================================
   PRODUTOS EM DESTAQUE
===================================================== */

function renderFeaturedProducts() {

    const container =
        document.getElementById(
            "featured-products"
        );


    const featured =
        products.slice(0, 4);


    container.innerHTML =
        featured
            .map(createProductCard)
            .join("");

}


/* =====================================================
   PRODUTOS
===================================================== */

function renderProducts(list = products) {

    const container =
        document.getElementById(
            "products-grid"
        );


    if (list.length === 0) {

        container.innerHTML = `
            <p>
                Nenhum produto encontrado.
            </p>
        `;

        return;

    }


    container.innerHTML =
        list
            .map(createProductCard)
            .join("");

}


function createProductCard(product) {

    return `

        <article class="product-card">

            <div class="product-image">

                ${product.icon}

            </div>

            <span class="product-category">

                ${product.category}

            </span>

            <h3>

                ${product.name}

            </h3>

            <div class="product-price">

                ${money(product.price)}

            </div>

            <div class="product-stock">

                ${product.stock} unidades disponíveis

            </div>

            <button
                class="primary-button"
                onclick="addToCart(${product.id})"
            >

                Adicionar ao carrinho

            </button>

        </article>

    `;

}


/* =====================================================
   BUSCA
===================================================== */

function searchProducts() {

    applyFilters();

}


function applyFilters() {

    const search =
        document
            .getElementById("product-search")
            .value
            .toLowerCase();


    const category =
        document
            .getElementById("category-filter")
            .value;


    const filtered =
        products.filter(function (product) {

            const matchesSearch =
                product.name
                    .toLowerCase()
                    .includes(search);


            const matchesCategory =
                category === "Todos" ||
                product.category === category;


            return (
                matchesSearch &&
                matchesCategory
            );

        });


    renderProducts(filtered);

}


/* =====================================================
   FILTRO POR CATEGORIA
===================================================== */

function filterCategory(category) {

    showPage("products");


    document
        .getElementById("category-filter")
        .value = category;


    applyFilters();

}


/* =====================================================
   CARRINHO
===================================================== */

function addToCart(productId) {

    const product =
        products.find(
            p => p.id === productId
        );


    if (!product) {

        return;

    }


    if (product.stock <= 0) {

        showToast(
            "Produto sem estoque."
        );

        return;

    }


    const existing =
        cart.find(
            item =>
                item.productId === productId
        );


    if (existing) {

        if (
            existing.quantity >=
            product.stock
        ) {

            showToast(
                "Quantidade máxima disponível."
            );

            return;

        }


        existing.quantity++;

    } else {

        cart.push({

            productId,

            quantity: 1

        });

    }


    updateCart();

    showToast(
        "Produto adicionado ao carrinho."
    );

}


function removeFromCart(productId) {

    cart =
        cart.filter(
            item =>
                item.productId !== productId
        );


    updateCart();

}


function increaseQuantity(productId) {

    const product =
        getProductById(productId);


    const item =
        cart.find(
            i => i.productId === productId
        );


    if (!item || !product) {

        return;

    }


    if (
        item.quantity >=
        product.stock
    ) {

        showToast(
            "Limite de estoque atingido."
        );

        return;

    }


    item.quantity++;

    updateCart();

}


function decreaseQuantity(productId) {

    const item =
        cart.find(
            i => i.productId === productId
        );


    if (!item) {

        return;

    }


    item.quantity--;


    if (item.quantity <= 0) {

        removeFromCart(productId);

        return;

    }


    updateCart();

}


/* =====================================================
   ATUALIZAR CARRINHO
===================================================== */

function updateCart() {

    const count =
        cart.reduce(
            (total, item) =>
                total + item.quantity,
            0
        );


    document
        .getElementById("cart-count")
        .textContent = count;

    saveCart();

    renderCart();

}


function getCartTotal() {

    return cart.reduce(
        function (total, item) {

            const product =
                products.find(
                    p =>
                        p.id ===
                        item.productId
                );


            if (!product) {

                return total;

            }


            return (
                total +
                product.price *
                item.quantity
            );

        },
        0
    );

}


/* =====================================================
   RENDER CARRINHO
===================================================== */

function renderCart() {

    const container =
        document.getElementById(
            "cart-items"
        );


    const total =
        getCartTotal();


    document
        .getElementById("cart-total")
        .textContent = money(total);


    if (cart.length === 0) {

        container.innerHTML = `

            <div style="padding:30px;text-align:center">

                <div style="font-size:50px">
                    🛒
                </div>

                <h3>
                    Seu carrinho está vazio
                </h3>

                <p>
                    Adicione produtos para começar.
                </p>

            </div>

        `;

        return;

    }


    container.innerHTML =
        cart.map(function (item) {

            const product =
                products.find(
                    p =>
                        p.id ===
                        item.productId
                );


            if (!product) {

                return "";

            }


            return `

                <div class="cart-item">

                    <div
                        style="
                        font-size:35px;
                        "
                    >
                        ${product.icon}
                    </div>

                    <div class="cart-item-info">

                        <strong>
                            ${product.name}
                        </strong>

                        <div>
                            ${money(product.price)}
                        </div>

                        <div class="cart-item-actions">

                            <button
                                onclick="
                                decreaseQuantity(
                                    ${product.id}
                                )
                                "
                            >
                                −
                            </button>

                            <strong>
                                ${item.quantity}
                            </strong>

                            <button
                                onclick="
                                increaseQuantity(
                                    ${product.id}
                                )
                                "
                            >
                                +
                            </button>

                            <button
                                class="remove-button"
                                onclick="
                                removeFromCart(
                                    ${product.id}
                                )
                                "
                            >
                                Remover
                            </button>

                        </div>

                    </div>

                </div>

            `;

        }).join("");

}


/* =====================================================
   ABRIR / FECHAR CARRINHO
===================================================== */

function openCart() {

    document
        .getElementById("cart-drawer")
        .classList.add("active");


    document
        .getElementById("cart-overlay")
        .classList.add("active");


    renderCart();

}


function closeCart() {

    document
        .getElementById("cart-drawer")
        .classList.remove("active");


    document
        .getElementById("cart-overlay")
        .classList.remove("active");

}


/* =====================================================
   LOGIN
===================================================== */

function openLogin() {

    if (currentUser) {

        openUserMenu();

        return;

    }


    openModal(`

        <button
            class="modal-close"
            onclick="closeModal()"
        >
            ×
        </button>

        <h2>
            Entrar
        </h2>

        <form
            class="form"
            onsubmit="login(event)"
        >

            <input
                id="login-email"
                type="email"
                placeholder="E-mail"
                required
            >

            <input
                id="login-password"
                type="password"
                placeholder="Senha"
                required
            >

            <button
                class="primary-button"
                type="submit"
            >
                Entrar
            </button>

        </form>

        <p style="margin-top:20px;text-align:center">

            Ainda não possui conta?

            <button
                class="link-button"
                onclick="openRegister()"
            >
                Criar conta
            </button>

        </p>

    `);

}


/* =====================================================
   CADASTRO
===================================================== */

function openRegister() {

    openModal(`

        <button
            class="modal-close"
            onclick="closeModal()"
        >
            ×
        </button>

        <h2>
            Criar conta
        </h2>

        <form
            class="form"
            onsubmit="register(event)"
        >

            <input
                id="register-name"
                type="text"
                placeholder="Nome completo"
                required
            >

            <input
                id="register-email"
                type="email"
                placeholder="E-mail"
                required
            >

            <input
                id="register-password"
                type="password"
                placeholder="Senha"
                minlength="6"
                required
            >

            <input
                id="register-address"
                type="text"
                placeholder="Endereço"
                required
            >

            <button
                class="primary-button"
                type="submit"
            >
                Criar minha conta
            </button>

        </form>

    `);

}


/* =====================================================
   LOGIN
===================================================== */

function login(event) {

    event.preventDefault();


    const email =
        document
            .getElementById("login-email")
            .value;


    const password =
        document
            .getElementById("login-password")
            .value;


    /*
        DEMO:

        Cliente:
        qualquer e-mail normal

        Gerente:
        gerente@mercado.com

        Senha do gerente:
        123456
    */


    if (
        email ===
        "gerente@mercado.com" &&
        password ===
        "123456"
    ) {

        currentUser = {

            name: "Gerente",
            email,
            role: "manager"

        };

    } else {

        currentUser = {

            name:
                email
                    .split("@")[0],

            email,

            role: "customer"

        };

    }


    saveUser();


    closeModal();

    updateLoginButton();

    showToast(
        "Login realizado com sucesso."
    );


    if (
        currentUser.role ===
        "manager"
    ) {

        setTimeout(
            openAdmin,
            300
        );

    }

}


/* =====================================================
   CADASTRO
===================================================== */

function register(event) {

    event.preventDefault();


    const name =
        document
            .getElementById("register-name")
            .value;


    const email =
        document
            .getElementById("register-email")
            .value;


    currentUser = {

        name,

        email,

        role: "customer"

    };


    saveUser();


    closeModal();

    updateLoginButton();

    showToast(
        "Conta criada com sucesso!"
    );

}


/* =====================================================
   USUÁRIO
===================================================== */

function updateLoginButton() {

    const button =
        document.getElementById(
            "login-header-button"
        );


    if (!currentUser) {

        button.textContent =
            "Entrar";

        return;

    }


    button.textContent =
        currentUser.name;

}


function openUserMenu() {

    let adminButton = "";


    if (
        currentUser.role ===
        "manager"
    ) {

        adminButton = `

            <button
                class="primary-button full"
                onclick="openAdmin()"
            >
                Painel do gerente
            </button>

        `;

    }


    openModal(`

        <button
            class="modal-close"
            onclick="closeModal()"
        >
            ×
        </button>

        <h2>
            Olá, ${currentUser.name}
        </h2>

        <p>
            ${currentUser.email}
        </p>

        <div
            style="
            display:grid;
            gap:10px;
            margin-top:20px;
            "
        >

            ${adminButton}

            <button
                class="secondary-button"
                onclick="
                showPage('orders');
                closeModal();
                "
            >
                Meus pedidos
            </button>

            <button
                class="secondary-button"
                onclick="logout()"
            >
                Sair da conta
            </button>

        </div>

    `);

}


/* =====================================================
   LOGOUT
===================================================== */

function logout() {

    currentUser = null;
    authToken = null;

    saveUser();

    closeModal();

    updateLoginButton();

    showPage("home");

    showToast(
        "Você saiu da sua conta."
    );

}


/* =====================================================
   CHECKOUT
===================================================== */

function openCheckout() {

    if (cart.length === 0) {

        showToast(
            "Adicione produtos ao carrinho."
        );

        return;

    }


    if (!currentUser) {

        closeCart();

        openLogin();

        return;

    }


    const subtotal =
        getCartTotal();


    const delivery =
        subtotal >= 100
            ? 0
            : 8.90;


    const total =
        subtotal + delivery;


    openModal(`

        <button
            class="modal-close"
            onclick="closeModal()"
        >
            ×
        </button>

        <h2>
            Finalizar compra
        </h2>

        <form
            class="form"
            onsubmit="finishOrder(event)"
        >

            <label>
                Endereço de entrega
            </label>

            <input
                id="checkout-address"
                type="text"
                placeholder="Rua, número"
                required
            >

            <input
                id="checkout-neighborhood"
                type="text"
                placeholder="Bairro"
                required
            >

            <input
                id="checkout-city"
                type="text"
                placeholder="Cidade"
                required
            >

            <label>
                Forma de pagamento
            </label>

            <select
                id="checkout-payment"
                required
            >

                <option value="">
                    Selecione
                </option>

                <option value="PIX">
                    PIX
                </option>

                <option value="CARTAO">
                    Cartão
                </option>

                <option value="DINHEIRO">
                    Dinheiro
                </option>

            </select>

            <textarea
                id="checkout-notes"
                placeholder="Observações da entrega"
            ></textarea>


            <div>

                <p>
                    Subtotal:
                    <strong>
                        ${money(subtotal)}
                    </strong>
                </p>

                <p>
                    Entrega:
                    <strong>
                        ${
                            delivery === 0
                                ? "GRÁTIS"
                                : money(delivery)
                        }
                    </strong>
                </p>

                <h3>
                    Total:
                    ${money(total)}
                </h3>

            </div>


            <button
                class="primary-button"
                type="submit"
            >
                Confirmar pedido
            </button>

        </form>

    `);

}


/* =====================================================
   FINALIZAR PEDIDO
===================================================== */

function finishOrder(event) {

    event.preventDefault();


    const subtotal =
        getCartTotal();


    const delivery =
        subtotal >= 100
            ? 0
            : 8.90;


    const orderItems =
        cart.map(
            item => {

                const product =
                    getProductById(
                        item.productId
                    );


                return {

                    id:
                        product.id,

                    name:
                        product.name,

                    quantity:
                        item.quantity,

                    price:
                        product.price

                };

            }
        );

    const order = {

        id:
            Date.now(),

        customer:
            currentUser.name,

        customerEmail:
            currentUser.email,

        items:
            orderItems,

        subtotal,

        delivery,

        total:
            subtotal + delivery,

        address:
            document
                .getElementById(
                    "checkout-address"
                )
                .value,

        neighborhood:
            document
                .getElementById(
                    "checkout-neighborhood"
                )
                .value,

        city:
            document
                .getElementById(
                    "checkout-city"
                )
                .value,

        payment:
            document
                .getElementById(
                    "checkout-payment"
                )
                .value,

        notes:
            document
                .getElementById(
                    "checkout-notes"
                )
                .value,

        status:
            "Pedido recebido",

        date:
            new Date().toLocaleString(
                "pt-BR"
            )

    };


    const savedOrder = await submitOrder(order);

    if (!savedOrder) {
        return;
    }

    cart = [];

    saveCart();

    updateCart();

    closeCart();

    closeModal();

    await loadProducts();

    await renderOrders();

    showToast(
        `Pedido #${savedOrder.id} realizado!`
    );


    setTimeout(
        () => showPage("orders"),
        500
    );

}


/* =====================================================
   PEDIDOS
===================================================== */

async function renderOrders() {

    const container =
        document.getElementById(
            "orders-container"
        );


    if (!currentUser) {

        container.innerHTML = `

            <div class="order-card">

                <h3>
                    Faça login para ver seus pedidos.
                </h3>

                <br>

                <button
                    class="primary-button"
                    onclick="openLogin()"
                >
                    Entrar
                </button>

            </div>

        `;

        return;

    }


    const userOrders =
        await fetchUserOrders();


    if (userOrders.length === 0) {

        container.innerHTML = `

            <div class="order-card">

                <h3>
                    Você ainda não fez nenhum pedido.
                </h3>

                <br>

                <button
                    class="primary-button"
                    onclick="showPage('products')"
                >
                    Começar a comprar
                </button>

            </div>

        `;

        return;

    }


    container.innerHTML =
        userOrders
            .map(createOrderCard)
            .join("");

}


function createOrderCard(order) {

    const items =
        order.items
            .map(
                item =>
                    `${item.quantity}x ${item.name}`
            )
            .join(", ");


    return `

        <div class="order-card">

            <div class="order-header">

                <div>

                    <strong>
                        Pedido #${order.id}
                    </strong>

                    <div>
                        ${order.date}
                    </div>

                </div>

                <span class="order-status">

                    ${order.status}

                </span>

            </div>


            <div class="order-products">

                ${items}

            </div>


            <p>
                Entrega:
                ${order.address},
                ${order.neighborhood}
            </p>

            <p>
                Pagamento:
                ${order.payment}
            </p>

            <br>

            <div class="order-total">

                Total:
                ${money(order.total)}

            </div>

        </div>

    `;

}


/* =====================================================
   ADMIN
===================================================== */

async function toggleMobileMenu() {
    const menu = document.getElementById("mobile-menu");
    const isActive = menu.classList.contains("active");

    menu.classList.toggle("active", !isActive);
    menu.setAttribute("aria-hidden", isActive);
}

function openAdmin() {

    closeModal();


    if (
        !currentUser ||
        currentUser.role !== "manager"
    ) {

        showToast(
            "Acesso permitido somente ao gerente."
        );

        return;

    }


    showPage("admin");

    const overview = await fetchAdminOverview();

    if (!overview) {
        return;
    }

    document
        .getElementById(
            "admin-products"
        )
        .textContent =
        overview.productCount;


    document
        .getElementById(
            "admin-orders"
        )
        .textContent =
        overview.orderCount;


    document
        .getElementById(
            "admin-customers"
        )
        .textContent =
        overview.customerCount;


    document
        .getElementById(
            "admin-revenue"
        )
        .textContent =
        money(overview.revenue);


    const list =
        document.getElementById(
            "admin-orders-list"
        );


    if (!overview.recentOrders ||
        overview.recentOrders.length === 0) {

        list.innerHTML =
            "<p>Nenhum pedido ainda.</p>";

        return;

    }


    list.innerHTML =
        overview.recentOrders
            .map(
                order => `

                    <div class="order-card">

                        <strong>
                            Pedido #${order.id}
                        </strong>

                        <p>
                            Cliente:
                            ${order.customer}
                        </p>

                        <p>
                            Total:
                            ${money(order.total)}
                        </p>

                        <p>
                            Status:
                            ${order.status}
                        </p>

                    </div>

                `
            )
            .join("");

}


/* =====================================================
   PESQUISA
===================================================== */

function openSearch() {

    openModal(`

        <button
            class="modal-close"
            onclick="closeModal()"
        >
            ×
        </button>

        <h2>
            Pesquisar produtos
        </h2>

        <form
            class="form"
            onsubmit="performSearch(event)"
        >

            <input
                id="global-search"
                placeholder="Digite o nome do produto"
                autofocus
                required
            >

            <button
                class="primary-button"
                type="submit"
            >
                Pesquisar
            </button>

        </form>

    `);

}


function performSearch(event) {

    event.preventDefault();


    const query =
        document
            .getElementById(
                "global-search"
            )
            .value
            .toLowerCase();


    closeModal();

    showPage("products");


    document
        .getElementById(
            "product-search"
        )
        .value = query;


    applyFilters();

}


/* =====================================================
   MODAL
===================================================== */

function openModal(content) {

    const modal =
        document.getElementById(
            "modal"
        );

    document
        .getElementById(
            "modal-content"
        )
        .innerHTML = content;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");

}


function closeModal() {

    const modal =
        document.getElementById(
            "modal"
        );

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");

}


/* =====================================================
   TOAST
===================================================== */

let toastTimeout;


function showToast(message) {

    const toast =
        document.getElementById(
            "toast"
        );


    toast.textContent =
        message;


    toast.classList.add(
        "active"
    );


    clearTimeout(
        toastTimeout
    );


    toastTimeout =
        setTimeout(
            function () {

                toast.classList.remove(
                    "active"
                );

            },
            2500
        );

}