
/*global document, window, history, location, localStorage, fetch, FormData */
(function () {
    "use strict";

    const popup = document.getElementById("popup");
    const form = document.getElementById("feedback");
    const status = document.getElementById("status");
    const send = document.getElementById("send");
    const key = "feedbackDraft";
    const fields = Array.from(form.querySelectorAll("input, textarea"));

    // Сохранение данных формы
    function save() {
        const data = {};
        fields.forEach(function (field) {
            data[field.name] = field.type === "checkbox"
                ? field.checked
                : field.value;
        });
        localStorage.setItem(key, JSON.stringify(data));
    }

    // Восстановление данных формы
    function restore() {
        const data = JSON.parse(localStorage.getItem(key) || "{}");

        fields.forEach(function (field) {
            if (field.type === "checkbox") {
                field.checked = data[field.name] === true;
            } else {
                field.value = data[field.name] || "";
            }
        });
    }

    // Отображение формы в зависимости от URL
    function syncPopup() {
        if (location.hash === "#feedback") {
            if (!popup.open) {
                popup.showModal();
            }
        } else if (popup.open) {
            popup.close();
        }
    }

    // Закрытие формы
    function closePopup() {
        if (history.state && history.state.feedback) {
            history.back();
        } else {
            history.replaceState(
                null,
                "",
                location.pathname + location.search
            );
            syncPopup();
        }
    }

    // Открытие формы и изменение URL
    document.getElementById("open").addEventListener("click", function () {
        history.pushState({feedback: true}, "", "#feedback");
        syncPopup();
    });

    document.getElementById("close").addEventListener("click", closePopup);

    // Закрытие формы клавишей Escape
    popup.addEventListener("cancel", function (event) {
        event.preventDefault();
        closePopup();
    });

    // Обработка кнопки «Назад» браузера
    window.addEventListener("popstate", syncPopup);

    // Сохранение при изменении полей
    form.addEventListener("input", save);

    // Отправка формы на сервер
    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        send.disabled = true;
        status.textContent = "Отправка...";

        try {
            if (form.action.includes("YOUR_FORM_ID")) {
                throw new Error("Укажите ID формы Formcarry.");
            }

            const response = await fetch(form.action, {
                method: "POST",
                headers: {Accept: "application/json"},
                body: new FormData(form)
            });

            if (!response.ok) {
                throw new Error("Ошибка сервера.");
            }

            form.reset();
            localStorage.removeItem(key);
            status.textContent = "Сообщение успешно отправлено!";

        } catch (error) {
            status.textContent = "Не удалось отправить. " + error.message;

        } finally {
            send.disabled = false;
        }
    });

    restore();
    syncPopup();
}());
