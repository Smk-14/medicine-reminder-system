
/* =====================================================
   MEDICARE - MEDICINE REMINDER SYSTEM
   Complete JavaScript
   ===================================================== */


/* =====================================================
   1. ADD REMINDER TIME
   ===================================================== */

function addReminder() {

    const container = document.getElementById("reminder-container");

    if (!container) return;

    const row = document.createElement("div");

    row.className = "reminder-row";

    row.innerHTML = `
        <input
            type="time"
            name="reminder_times"
            required
        >

        <button
            type="button"
            onclick="removeReminder(this)"
            class="remove-time-btn"
        >
            Remove
        </button>
    `;

    container.appendChild(row);

    updateRemoveButtons();
}


/* =====================================================
   2. REMOVE REMINDER TIME
   ===================================================== */

function removeReminder(button) {

    const container = document.getElementById("reminder-container");

    if (!container) return;

    const rows = container.querySelectorAll(".reminder-row");

    if (rows.length > 1) {

        button.closest(".reminder-row").remove();

    }

    updateRemoveButtons();
}


/* =====================================================
   3. UPDATE REMOVE BUTTONS
   ===================================================== */

function updateRemoveButtons() {

    const container = document.getElementById("reminder-container");

    if (!container) return;

    const rows = container.querySelectorAll(".reminder-row");

    rows.forEach(row => {

        const button = row.querySelector("button");

        if (button) {

            button.disabled = rows.length === 1;

        }

    });
}


/* =====================================================
   4. MAIN APPLICATION
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {


    /* -----------------------------------------------
       FLASH MESSAGES
       ----------------------------------------------- */

    document.querySelectorAll(".flash-message").forEach(message => {

        setTimeout(() => {

            message.style.transition = "opacity 0.5s";

            message.style.opacity = "0";

            setTimeout(() => message.remove(), 500);

        }, 5000);

    });


    updateRemoveButtons();


    /* -----------------------------------------------
       MEDICINE FORM VALIDATION
       ----------------------------------------------- */

    const medicineForm = document.querySelector(
        'form[action*="add_medicine"]'
    );

    if (medicineForm) {

        medicineForm.addEventListener("submit", function(event) {

            const startDate = document.getElementById("start_date");

            const endDate = document.getElementById("end_date");

            if (
                startDate &&
                endDate &&
                startDate.value &&
                endDate.value &&
                endDate.value < startDate.value
            ) {

                alert("End date cannot be before start date.");

                event.preventDefault();

            }

        });

    }


    /* =================================================
       5. NOTIFICATION ELEMENTS
       ================================================= */

    const modal = document.getElementById(
        "medicine-reminder-modal"
    );

    const notificationButton = document.getElementById(
        "enable-notifications-btn"
    );

    const notificationStatus = document.getElementById(
        "notification-status"
    );

    const notificationIndicator = document.getElementById(
        "notification-indicator"
    );


    // Stop if this page does not contain the reminder popup.

    if (!modal) return;


    const medicineName = document.getElementById(
        "popup-medicine-name"
    );

    const medicineDosage = document.getElementById(
        "popup-medicine-dosage"
    );

    const medicineTime = document.getElementById(
        "popup-medicine-time"
    );

    const takenButton = document.getElementById(
        "taken-button"
    );

    const missedButton = document.getElementById(
        "missed-button"
    );

    const snoozeButton = document.getElementById(
        "snooze-button"
    );

    const message = document.getElementById(
        "reminder-message"
    );


    if (
        !medicineName ||
        !medicineDosage ||
        !medicineTime ||
        !takenButton ||
        !missedButton ||
        !snoozeButton ||
        !message
    ) {

        console.error("Some reminder popup elements are missing.");

        return;

    }


    /* =================================================
       6. REMINDER VARIABLES
       ================================================= */

    let activeReminder = null;

    let checkingReminders = false;

    let updatingStatus = false;

    let reminderTimer = null;


    /* =================================================
       7. GET CURRENT TIME
       ================================================= */

    function getCurrentTime() {

        const now = new Date();

        const hours = String(now.getHours()).padStart(2, "0");

        const minutes = String(now.getMinutes()).padStart(2, "0");

        return `${hours}:${minutes}`;

    }


    /* =================================================
       8. NORMALIZE REMINDER TIME
       ================================================= */

    function normalizeTime(time) {

        if (!time) return "";

        return String(time).substring(0, 5);

    }


    /* =================================================
       9. UPDATE NOTIFICATION PERMISSION STATUS
       ================================================= */

    function updateNotificationStatus() {

        if (!("Notification" in window)) {

            if (notificationStatus) {

                notificationStatus.textContent =
                    "Your browser does not support desktop notifications.";

            }

            if (notificationIndicator) {

                notificationIndicator.textContent = "● Unsupported";

            }

            if (notificationButton) {

                notificationButton.disabled = true;

            }

            return;

        }


        if (Notification.permission === "granted") {

            if (notificationStatus) {

                notificationStatus.textContent =
                    "Desktop medicine notifications are enabled.";

            }

            if (notificationIndicator) {

                notificationIndicator.textContent = "● Enabled";

                notificationIndicator.style.color = "#15803d";

            }

            if (notificationButton) {

                notificationButton.textContent =
                    "✓ Notifications Enabled";

                notificationButton.disabled = true;

            }

        }


        else if (Notification.permission === "denied") {

            if (notificationStatus) {

                notificationStatus.textContent =
                    "Notifications are blocked. Allow them in browser settings.";

            }

            if (notificationIndicator) {

                notificationIndicator.textContent = "● Blocked";

                notificationIndicator.style.color = "#dc2626";

            }

            if (notificationButton) {

                notificationButton.textContent =
                    "Notifications Blocked";

                notificationButton.disabled = true;

            }

        }


        else {

            if (notificationStatus) {

                notificationStatus.textContent =
                    "Enable notifications to receive medicine reminders.";

            }

            if (notificationIndicator) {

                notificationIndicator.textContent = "● Not Enabled";

                notificationIndicator.style.color = "#b7791f";

            }

            if (notificationButton) {

                notificationButton.textContent =
                    "Enable Notifications";

                notificationButton.disabled = false;

            }

        }

    }


    /* =================================================
       10. ENABLE DESKTOP NOTIFICATIONS
       ================================================= */

    if (notificationButton) {

        notificationButton.addEventListener("click", async function() {

            if (!("Notification" in window)) {

                alert("Your browser does not support notifications.");

                return;

            }

            try {

                const permission =
                    await Notification.requestPermission();

                updateNotificationStatus();


                if (permission === "granted") {

                    const testNotification = new Notification(
                        "💊 MediCare",
                        {
                            body: "Medicine notifications are now enabled!"
                        }
                    );

                    testNotification.onclick = function() {

                        window.focus();

                        testNotification.close();

                    };

                    checkMedicineReminders();

                }

                else if (permission === "denied") {

                    alert(
                        "Notifications are blocked. Please allow them in your browser settings."
                    );

                }

            }

            catch (error) {

                console.error(
                    "Notification permission error:",
                    error
                );

                alert("Unable to enable notifications.");

            }

        });

    }


    updateNotificationStatus();


    /* =================================================
       11. CREATE DESKTOP NOTIFICATION
       ================================================= */

    function sendDesktopNotification(reminder) {

        if (!("Notification" in window)) return;

        if (Notification.permission !== "granted") return;


        const today = new Date().toISOString().split("T")[0];

        const notificationKey =
            "medicare_" +
            today + "_" +
            reminder.schedule_id + "_" +
            (reminder.snoozed_until || "original");


        // Prevent duplicate notifications.

        if (localStorage.getItem(notificationKey) === "sent") {

            return;

        }


        try {

            const notification = new Notification(
                "💊 Time for your medicine!",
                {
                    body:
                        "Medicine: " + reminder.name +
                        "\nDosage: " + reminder.dosage +
                        "\nTime: " + reminder.reminder_time,

                    tag: notificationKey,

                    requireInteraction: true
                }
            );


            localStorage.setItem(notificationKey, "sent");


            notification.onclick = function() {

                window.focus();

                notification.close();

            };

        }

        catch (error) {

            console.error(
                "Desktop notification error:",
                error
            );

        }

    }


    /* =================================================
       12. SHOW MEDICINE REMINDER POPUP
       ================================================= */

    function showReminder(reminder) {

        activeReminder = reminder;

        medicineName.textContent = reminder.name;

        medicineDosage.textContent = reminder.dosage;

        medicineTime.textContent = reminder.reminder_time;


        message.textContent = "";


        takenButton.disabled = false;

        missedButton.disabled = false;

        snoozeButton.disabled = false;


        modal.hidden = false;

        modal.setAttribute("aria-hidden", "false");


        // Show desktop notification too.

        sendDesktopNotification(reminder);


        takenButton.focus();

    }


    /* =================================================
       13. CLOSE REMINDER POPUP
       ================================================= */

    function closeReminder() {

        modal.hidden = true;

        modal.setAttribute("aria-hidden", "true");

        activeReminder = null;

    }


    /* =================================================
       14. CHECK SNOOZE TIME
       ================================================= */

    function isReminderDue(reminder) {

        if (reminder.status !== "Pending") {

            return false;

        }


        const currentTime = getCurrentTime();

        const scheduledTime = normalizeTime(
            reminder.reminder_time
        );


        // Check whether reminder has been snoozed.

        if (reminder.snoozed_until) {

            const snoozeDate = new Date(
                String(reminder.snoozed_until).replace(" ", "T")
            );

            const snoozeTime = snoozeDate.getTime();


            if (!Number.isNaN(snoozeTime)) {

                // Wait until snooze time arrives.

                if (Date.now() < snoozeTime) {

                    return false;

                }

                // Snooze time has arrived.

                return true;

            }

        }


        // Normal scheduled reminder.

        return currentTime >= scheduledTime;

    }


    /* =================================================
       15. FETCH MEDICINE REMINDERS FROM FLASK
       ================================================= */

    async function checkMedicineReminders() {

        if (checkingReminders || activeReminder) {

            return;

        }


        checkingReminders = true;


        try {

            const response = await fetch(
                "/api/reminders",
                {
                    method: "GET",

                    cache: "no-store",

                    headers: {
                        "Accept": "application/json"
                    }
                }
            );


            if (!response.ok) {

                throw new Error(
                    "Unable to fetch medicine reminders."
                );

            }


            const data = await response.json();


            if (!Array.isArray(data.reminders)) {

                throw new Error(
                    "Invalid reminder data received from server."
                );

            }


            // Find the first due medicine.

            const dueReminder = data.reminders.find(
                reminder => isReminderDue(reminder)
            );


            if (dueReminder) {

                showReminder(dueReminder);

            }

        }


        catch (error) {

            console.error(
                "Reminder checking error:",
                error
            );

        }


        finally {

            checkingReminders = false;

        }

    }


    /* =================================================
       16. UPDATE MEDICINE STATUS IN DATABASE
       ================================================= */

    async function updateMedicineStatus(status) {

        if (!activeReminder || updatingStatus) {

            return;

        }


        updatingStatus = true;


        takenButton.disabled = true;

        missedButton.disabled = true;

        snoozeButton.disabled = true;


        message.textContent = "Saving your response...";


        try {

            const response = await fetch(
                "/api/reminder/status",
                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json",

                        "Accept": "application/json"

                    },

                    body: JSON.stringify({

                        schedule_id: activeReminder.schedule_id,

                        status: status

                    })

                }
            );


            const result = await response.json();


            if (!response.ok || !result.success) {

                throw new Error(
                    result.message ||
                    "Unable to update medicine status."
                );

            }


            /* -----------------------------------------
               TAKEN
               ----------------------------------------- */

            if (status === "Taken") {

                message.textContent =
                    "✓ Medicine successfully marked as Taken!";

            }


            /* -----------------------------------------
               NOT TAKEN
               ----------------------------------------- */

            else if (status === "Missed") {

                message.textContent =
                    "Medicine marked as Not Taken.";

            }


            /* -----------------------------------------
               SNOOZE
               ----------------------------------------- */

            else if (status === "Pending") {

                message.textContent =
                    "⏰ Reminder snoozed for 5 minutes.";

            }


            setTimeout(function() {

                closeReminder();

                updatingStatus = false;


                if (
                    status === "Taken" ||
                    status === "Missed"
                ) {

                    // Refresh dashboard statistics.

                    window.location.reload();

                }

                else {

                    takenButton.disabled = false;

                    missedButton.disabled = false;

                    snoozeButton.disabled = false;

                    // Start checking reminders again.

                    checkMedicineReminders();

                }

            }, 1000);

        }


        catch (error) {

            console.error(
                "Medicine status update error:",
                error
            );


            message.textContent = error.message;


            updatingStatus = false;


            takenButton.disabled = false;

            missedButton.disabled = false;

            snoozeButton.disabled = false;

        }

    }


    /* =================================================
       17. TAKEN BUTTON
       ================================================= */

    takenButton.addEventListener("click", function() {

        updateMedicineStatus("Taken");

    });


    /* =================================================
       18. NOT TAKEN BUTTON
       ================================================= */

    missedButton.addEventListener("click", function() {

        updateMedicineStatus("Missed");

    });


    /* =================================================
       19. SNOOZE BUTTON
       ================================================= */

    snoozeButton.addEventListener("click", function() {

        updateMedicineStatus("Pending");

    });


    /* =================================================
       20. START AUTOMATIC REMINDER CHECKING
       ================================================= */

    // Check immediately when dashboard opens.

    checkMedicineReminders();


    // Check every 10 seconds.

    reminderTimer = setInterval(function() {

        if (!document.hidden) {

            checkMedicineReminders();

        }

    }, 10000);


    /* =================================================
       21. CHECK WHEN USER RETURNS TO DASHBOARD
       ================================================= */

    document.addEventListener(
        "visibilitychange",
        function() {

            if (!document.hidden) {

                updateNotificationStatus();

                checkMedicineReminders();

            }

        }
    );


    /* =================================================
       22. CHECK WHEN USER RETURNS TO BROWSER
       ================================================= */

    window.addEventListener("focus", function() {

        checkMedicineReminders();

    });


    /* =================================================
       23. CLEAN UP TIMER
       ================================================= */

    window.addEventListener("pagehide", function() {

        if (reminderTimer) {

            clearInterval(reminderTimer);

        }

    });


    console.log(
        "MediCare medicine reminder system initialized successfully."
    );

});
