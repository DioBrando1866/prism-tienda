(function () {
    "use strict";

    const csrfToken = $('meta[name="csrf-token"]').attr("content");
    const money = (n) => Number(n).toFixed(2);

    async function api(url, method = "GET", body) {
        const options = { method, headers: { "Accept": "application/json", "X-CSRF-Token": csrfToken } };
        if (body !== undefined) {
            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(body);
        }
        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
        return response.json();
    }

    const setTotalItems = (n) => $("#cart-total-items").text(n);

    const infoProductEl = document.getElementById("infoProduct");
    const cartModalEl = document.getElementById("cart-modal");
    const infoProduct = infoProductEl ? new bootstrap.Modal(infoProductEl) : null;
    const cartModal = cartModalEl ? new bootstrap.Modal(cartModalEl) : null;
    const $infoProduct = $(infoProductEl);
    const $cartModal = $(cartModalEl);

    $(document).on("click", "a.open-info-product", async function (event) {
        event.preventDefault();
        try {
            const data = await api(`/api/productos/${$(this).data("id")}`);
            $infoProduct.find("#productName").text(data.name);
            $infoProduct.find("#productPrice").text(money(data.price));
            $infoProduct.find("#productImage").attr("src", "/img/" + data.photo);
            infoProduct.show();
        } catch (error) {
            console.error("Error al cargar el producto:", error);
        }
    });

    $(document).on("click", "a.add-to-cart", async function (event) {
        event.preventDefault();
        try {
            const data = await api("/cart/add", "POST", { id: $(this).data("id") });
            $cartModal.find(".name").text(data.name);
            $cartModal.find("img").attr("src", "/img/" + data.photo);
            $cartModal.find("#quantity").val(data.quantity);
            $cartModal.find(".update").attr("data-id", data.id);
            $cartModal.find("#cart-modal-msg").text("");
            setTotalItems(data.totalItems);
            cartModal.show();
        } catch (error) {
            console.error("Error al añadir al carrito:", error);
        }
    });

    async function updateQuantity(id, quantity) {
        const data = await api("/cart/update", "PATCH", { id, quantity });
        setTotalItems(data.totalItems);
        return data;
    }

    $cartModal.on("click", ".update", async function () {
        const id = $(this).attr("data-id");
        const quantity = parseInt($cartModal.find("#quantity").val(), 10);
        if (!id || !(quantity >= 1)) return;
        try {
            await updateQuantity(id, quantity);
            $cartModal.find("#cart-modal-msg").text("Cart updated");
        } catch (error) {
            console.error("Error al actualizar el carrito:", error);
        }
    });

    $(document).on("click", ".update-cart-item", async function () {
        const $item = $(this).closest(".cart-item");
        const quantity = parseInt($item.find(".item-quantity").val(), 10);
        if (!(quantity >= 1)) return;
        try {
            const data = await updateQuantity($item.data("id"), quantity);
            $item.find(".item-subtotal").text(money(data.subtotal));
            $("#totalCartValue").text(money(data.totalCart));
        } catch (error) {
            console.error("Error al actualizar el carrito:", error);
        }
    });

    $(document).on("click", ".remove-from-cart", async function (event) {
        event.preventDefault();
        const $item = $(this).closest(".cart-item");
        const id = $item.data("id");
        try {
            const data = await api("/cart/delete", "DELETE", { id });
            setTotalItems(data.totalItems);
            $("#totalCartValue").text(money(data.totalCart));
            $item.hide("slow", function () {
                $item.remove();
                if ($(".cart-item").length === 0) $("#cart-empty").show();
            });
        } catch (error) {
            console.error("Error al eliminar del carrito:", error);
        }
    });
})();
