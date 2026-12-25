
from flask import (
    Flask, render_template, request,
    redirect, url_for, flash, jsonify
)

from database import get_db_connection, create_tables

from datetime import date, datetime, timedelta


app = Flask(__name__)
app.secret_key = "medicine_reminder_secret_key"


# -----------------------------------
# HELPER: SAVE MEDICINE STATUS
# -----------------------------------

def save_medicine_status(schedule_data, status, snoozed_until=None):

    conn = get_db_connection()

    today = date.today().isoformat()

    existing = conn.execute("""
        SELECT id
        FROM history
        WHERE medicine_id = ?
        AND taken_date = ?
        AND taken_time = ?
        ORDER BY id DESC
        LIMIT 1
    """, (
        schedule_data["medicine_id"],
        today,
        schedule_data["reminder_time"]
    )).fetchone()

    if existing:

        conn.execute("""
            UPDATE history
            SET status = ?,
                snoozed_until = ?
            WHERE id = ?
        """, (
            status,
            snoozed_until,
            existing["id"]
        ))

    else:

        conn.execute("""
            INSERT INTO history
            (medicine_id, taken_date, taken_time,
             status, snoozed_until)
            VALUES (?, ?, ?, ?, ?)
        """, (
            schedule_data["medicine_id"],
            today,
            schedule_data["reminder_time"],
            status,
            snoozed_until
        ))

    conn.commit()
    conn.close()


# -----------------------------------
# HOME / DASHBOARD
# -----------------------------------

@app.route("/")
def dashboard():

    conn = get_db_connection()

    today = date.today().isoformat()

    medicines = conn.execute("""
        SELECT *
        FROM medicines
        ORDER BY id DESC
    """).fetchall()

    total_medicines = len(medicines)

    upcoming = conn.execute("""
        SELECT
            schedules.id AS schedule_id,
            medicines.id AS medicine_id,
            medicines.name,
            medicines.dosage,
            schedules.reminder_time,

            COALESCE(
                (
                    SELECT history.status
                    FROM history
                    WHERE history.medicine_id = medicines.id
                    AND history.taken_date = ?
                    AND history.taken_time = schedules.reminder_time
                    ORDER BY history.id DESC
                    LIMIT 1
                ),
                'Pending'
            ) AS status

        FROM schedules

        JOIN medicines
        ON schedules.medicine_id = medicines.id

        WHERE medicines.start_date <= ?
        AND medicines.end_date >= ?

        ORDER BY schedules.reminder_time
    """, (today, today, today)).fetchall()

    taken = conn.execute("""
        SELECT COUNT(*)
        FROM history
        WHERE taken_date = ?
        AND status = 'Taken'
    """, (today,)).fetchone()[0]

    missed = conn.execute("""
        SELECT COUNT(*)
        FROM history
        WHERE taken_date = ?
        AND status = 'Missed'
    """, (today,)).fetchone()[0]

    pending = sum(
        1 for item in upcoming
        if item["status"] == "Pending"
    )

    conn.close()

    return render_template(
        "dashboard.html",
        medicines=medicines,
        upcoming=upcoming,
        total_medicines=total_medicines,
        taken=taken,
        missed=missed,
        pending=pending
    )


# -----------------------------------
# ADD MEDICINE
# -----------------------------------

@app.route("/add_medicine", methods=["GET", "POST"])
def add_medicine():

    if request.method == "POST":

        name = request.form["name"].strip()
        dosage = request.form["dosage"].strip()
        frequency = request.form["frequency"]
        start_date = request.form["start_date"]
        end_date = request.form["end_date"]
        instructions = request.form.get("instructions", "")

        reminder_times = list(dict.fromkeys(
            request.form.getlist("reminder_times")
        ))

        if not all([
            name, dosage, frequency,
            start_date, end_date
        ]):
            flash("Please fill all required fields!", "error")
            return redirect(url_for("add_medicine"))

        if end_date < start_date:
            flash("End date cannot be before start date!", "error")
            return redirect(url_for("add_medicine"))

        if not reminder_times or any(
            not t or len(t) != 5 or t[2] != ":"
            for t in reminder_times
        ):
            flash("Please add valid reminder times!", "error")
            return redirect(url_for("add_medicine"))

        conn = get_db_connection()

        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO medicines
            (name, dosage, frequency,
             start_date, end_date, instructions)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            name, dosage, frequency,
            start_date, end_date, instructions
        ))

        medicine_id = cursor.lastrowid

        for reminder_time in reminder_times:

            cursor.execute("""
                INSERT INTO schedules
                (medicine_id, reminder_time)
                VALUES (?, ?)
            """, (medicine_id, reminder_time))

        conn.commit()
        conn.close()

        flash("Medicine added successfully!", "success")

        return redirect(url_for("dashboard"))

    return render_template("add_medicine.html")


# -----------------------------------
# DELETE MEDICINE
# -----------------------------------

@app.route("/delete_medicine/<int:medicine_id>", methods=["POST"])
def delete_medicine(medicine_id):

    conn = get_db_connection()

    conn.execute("""
        DELETE FROM history
        WHERE medicine_id = ?
    """, (medicine_id,))

    conn.execute("""
        DELETE FROM schedules
        WHERE medicine_id = ?
    """, (medicine_id,))

    conn.execute("""
        DELETE FROM medicines
        WHERE id = ?
    """, (medicine_id,))

    conn.commit()
    conn.close()

    flash("Medicine deleted successfully!", "success")

    return redirect(url_for("dashboard"))


# -----------------------------------
# SCHEDULE PAGE
# -----------------------------------

@app.route("/schedule")
def schedule():

    conn = get_db_connection()

    today = date.today().isoformat()

    schedules = conn.execute("""
        SELECT
            schedules.id AS schedule_id,
            medicines.id AS medicine_id,
            medicines.name,
            medicines.dosage,
            schedules.reminder_time

        FROM schedules

        JOIN medicines
        ON schedules.medicine_id = medicines.id

        WHERE medicines.start_date <= ?
        AND medicines.end_date >= ?

        ORDER BY schedules.reminder_time
    """, (today, today)).fetchall()

    conn.close()

    return render_template(
        "schedule.html",
        schedules=schedules
    )


# -----------------------------------
# API: GET TODAY'S REMINDERS
# -----------------------------------

@app.route("/api/reminders")
def get_reminders():

    today = date.today().isoformat()

    conn = get_db_connection()

    reminders = conn.execute("""
        SELECT
            schedules.id AS schedule_id,
            medicines.id AS medicine_id,
            medicines.name,
            medicines.dosage,
            schedules.reminder_time,

            COALESCE(
                (
                    SELECT history.status
                    FROM history
                    WHERE history.medicine_id = medicines.id
                    AND history.taken_date = ?
                    AND history.taken_time = schedules.reminder_time
                    ORDER BY history.id DESC
                    LIMIT 1
                ),
                'Pending'
            ) AS status,

            (
                SELECT history.snoozed_until
                FROM history
                WHERE history.medicine_id = medicines.id
                AND history.taken_date = ?
                AND history.taken_time = schedules.reminder_time
                ORDER BY history.id DESC
                LIMIT 1
            ) AS snoozed_until

        FROM schedules

        JOIN medicines
        ON schedules.medicine_id = medicines.id

        WHERE medicines.start_date <= ?
        AND medicines.end_date >= ?

        ORDER BY schedules.reminder_time
    """, (today, today, today, today)).fetchall()

    conn.close()

    return jsonify({
        "date": today,
        "reminders": [dict(item) for item in reminders]
    })


# -----------------------------------
# API: UPDATE REMINDER STATUS
# -----------------------------------

@app.route("/api/reminder/status", methods=["POST"])
def update_reminder_status():

    data = request.get_json(silent=True) or {}

    schedule_id = data.get("schedule_id")
    status = data.get("status")

    if not schedule_id or status not in ["Taken", "Missed", "Pending"]:
        return jsonify({
            "success": False,
            "message": "Invalid reminder information."
        }), 400

    conn = get_db_connection()

    schedule_data = conn.execute("""
        SELECT medicine_id, reminder_time
        FROM schedules
        WHERE id = ?
    """, (schedule_id,)).fetchone()

    conn.close()

    if not schedule_data:
        return jsonify({
            "success": False,
            "message": "Reminder not found."
        }), 404

    if status == "Pending":

        snoozed_until = (
            datetime.now() + timedelta(minutes=5)
        ).isoformat(timespec="seconds")

    else:
        snoozed_until = None

    save_medicine_status(
        schedule_data,
        status,
        snoozed_until
    )

    return jsonify({
        "success": True,
        "status": status,
        "message": "Medicine status updated successfully."
    })


# -----------------------------------
# OLD SCHEDULE STATUS ROUTE
# -----------------------------------

@app.route("/mark/<int:schedule_id>/<status>", methods=["POST"])
def mark_medicine(schedule_id, status):

    if status not in ["Taken", "Missed"]:
        flash("Invalid medicine status!", "error")
        return redirect(url_for("schedule"))

    conn = get_db_connection()

    schedule_data = conn.execute("""
        SELECT medicine_id, reminder_time
        FROM schedules
        WHERE id = ?
    """, (schedule_id,)).fetchone()

    conn.close()

    if schedule_data:

        save_medicine_status(schedule_data, status)

        flash("Medicine status updated!", "success")

    else:
        flash("Schedule not found!", "error")

    return redirect(url_for("schedule"))


# -----------------------------------
# MEDICINE HISTORY
# -----------------------------------

@app.route("/history")
def history():

    conn = get_db_connection()

    records = conn.execute("""
        SELECT
            history.id,
            medicines.name,
            medicines.dosage,
            history.taken_date,
            history.taken_time,
            history.status

        FROM history

        JOIN medicines
        ON history.medicine_id = medicines.id

        ORDER BY
            history.taken_date DESC,
            history.taken_time DESC
    """).fetchall()

    conn.close()

    return render_template(
        "history.html",
        records=records
    )


# -----------------------------------
# RUN APPLICATION
# -----------------------------------

if __name__ == "__main__":

    create_tables()

    app.run(
        debug=True,
        port=5001
    )
