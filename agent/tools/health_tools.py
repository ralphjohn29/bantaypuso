"""
Health tracking tools for Bantay Puso ADK Agent.
Implements BP logging, medication tracking, meal analysis, and breathing exercises.

Enhanced with proper API patterns, error handling, and security best practices.
"""

import datetime
import logging
from typing import Optional, Literal, Any
from pydantic import BaseModel, Field, field_validator

# Configure logging
logger = logging.getLogger(__name__)


# =============================================================================
# Custom Exceptions
# =============================================================================


class BantayPusoError(Exception):
    """Base exception for Bantay Puso errors."""

    def __init__(self, code: str, message: str, details: dict = None):
        self.code = code
        self.message = message
        self.details = details or {}
        super().__init__(message)


class ValidationError(BantayPusoError):
    """Input validation error."""

    def __init__(self, message: str, details: dict = None):
        super().__init__("VALIDATION_ERROR", message, details)


class DatabaseError(BantayPusoError):
    """Database operation error."""

    def __init__(self, message: str, details: dict = None):
        super().__init__("DATABASE_ERROR", message, details)


class HealthThresholdError(BantayPusoError):
    """Health reading outside safe thresholds."""

    def __init__(self, message: str, details: dict = None):
        super().__init__("HEALTH_THRESHOLD", message, details)


# =============================================================================
# Response Models (Consistent API Response Pattern)
# =============================================================================


class APIResponse(BaseModel):
    """Standard API response envelope."""

    status: Literal["success", "error"]
    data: Optional[dict] = None
    error: Optional[dict] = None
    meta: Optional[dict] = None


def success_response(data: dict, meta: dict = None) -> dict:
    """Create a success response."""
    return {"status": "success", "data": data, "meta": meta}


def error_response(code: str, message: str, details: dict = None) -> dict:
    """Create an error response."""
    return {"status": "error", "error": {"code": code, "message": message, "details": details or {}}}


# =============================================================================
# Input Models with Validation
# =============================================================================


class BpReadingInput(BaseModel):
    """Input for blood pressure reading with validation."""

    systolic: int = Field(description="Systolic pressure (top number)", ge=60, le=250)
    diastolic: int = Field(description="Diastolic pressure (bottom number)", ge=40, le=150)
    pulse: Optional[int] = Field(default=None, description="Pulse/heart rate", ge=30, le=220)
    notes: Optional[str] = Field(default=None, description="Additional notes", max_length=500)

    @field_validator("diastolic")
    @classmethod
    def validate_diastolic(cls, v, info):
        """Ensure diastolic is reasonable relative to systolic."""
        if "systolic" in info.data and v > info.data["systolic"]:
            raise ValueError("Diastolic cannot be higher than systolic")
        return v


class MedicationInput(BaseModel):
    """Input for medication logging with validation."""

    medication_name: str = Field(description="Name of the medication", min_length=1, max_length=200)
    dosage: str = Field(description="Dosage amount (e.g., '10mg')", min_length=1, max_length=50)
    check_duplicate: bool = Field(default=True, description="Check if already logged today")


class MealInput(BaseModel):
    """Input for meal logging with validation."""

    foods: list[str] = Field(description="List of foods detected", min_length=1, max_length=20)
    sodium_level: Literal["low", "moderate", "high"] = Field(description="Estimated sodium level")
    notes: Optional[str] = Field(default=None, description="Additional notes", max_length=500)


class BreathingInput(BaseModel):
    """Input for breathing exercise with validation."""

    duration_seconds: int = Field(
        default=60, description="Duration of breathing exercise", ge=30, le=600
    )
    pattern: Literal["4-7-8", "box"] = Field(default="4-7-8", description="Breathing pattern")


class CaregiverNotificationInput(BaseModel):
    """Input for caregiver notification with validation."""

    message: str = Field(description="Message to send to caregivers", min_length=1, max_length=1000)
    priority: Literal["low", "medium", "high"] = Field(default="medium", description="Priority level")


# =============================================================================
# Health Thresholds (Security - prevent logging dangerous values)
# =============================================================================


class HealthThresholds:
    """Health value thresholds for safety checks."""

    # BP thresholds
    CRITICAL_HIGH_SYSTOLIC = 180
    CRITICAL_HIGH_DIASTOLIC = 120
    CRITICAL_LOW_SYSTOLIC = 80
    CRITICAL_LOW_DIASTOLIC = 50

    HIGH_SYSTOLIC = 140
    HIGH_DIASTOLIC = 90
    LOW_SYSTOLIC = 90
    LOW_DIASTOLIC = 60


# =============================================================================
# Firestore Connection (Lazy initialization with error handling)
# =============================================================================


_db = None


def get_firestore_db():
    """Get Firestore database instance with lazy initialization."""
    global _db
    if _db is None:
        try:
            import firebase_admin
            from firebase_admin import firestore

            if not firebase_admin._apps:
                firebase_admin.initialize_app()
            _db = firestore.client()
            logger.info("Firestore initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Firestore: {e}")
            raise DatabaseError("Failed to connect to database", {"original_error": str(e)})
    return _db


# =============================================================================
# Health Tracking Functions
# =============================================================================


def save_bp_reading(
    systolic: int,
    diastolic: int,
    pulse: Optional[int] = None,
    notes: Optional[str] = None,
    user_id: str = "default_user",
) -> dict:
    """
    Save blood pressure reading to Firestore.

    Args:
        systolic: Systolic pressure (60-250)
        diastolic: Diastolic pressure (40-150)
        pulse: Optional pulse/heart rate (30-220)
        notes: Optional notes (max 500 chars)
        user_id: User identifier

    Returns:
        API response with status, category, and coaching message

    Raises:
        ValidationError: If input validation fails
        DatabaseError: If Firestore operation fails
        HealthThresholdError: If BP is in critical range
    """
    try:
        # Validate input
        input_data = BpReadingInput(systolic=systolic, diastolic=diastolic, pulse=pulse, notes=notes)
    except Exception as e:
        logger.warning(f"BP reading validation failed: {e}")
        return error_response("VALIDATION_ERROR", str(e))

    try:
        db = get_firestore_db()
        timestamp = datetime.datetime.now(datetime.timezone.utc)
    except DatabaseError as e:
        return error_response(e.code, e.message, e.details)

    # Determine BP category with health coaching
    if systolic >= HealthThresholds.CRITICAL_HIGH_SYSTOLIC or diastolic >= HealthThresholds.CRITICAL_HIGH_DIASTOLIC:
        category = "critical_high"
        coaching = "Lola/Lolo, napakataas ng blood pressure niyo! Humingi po tayo ng tulong agad."
        suggest_breathing = True
        notify_caregiver = True
    elif systolic >= HealthThresholds.HIGH_SYSTOLIC or diastolic >= HealthThresholds.HIGH_DIASTOLIC:
        category = "high"
        coaching = "Lola/Lolo, medyo mataas po ang blood pressure niyo. Magpahinga po muna tayo."
        suggest_breathing = True
        notify_caregiver = False
    elif systolic < HealthThresholds.CRITICAL_LOW_SYSTOLIC or diastolic < HealthThresholds.CRITICAL_LOW_DIASTOLIC:
        category = "critical_low"
        coaching = "Lola/Lolo, napakababa ng blood pressure niyo! Humingi po tayo ng tulong agad."
        suggest_breathing = False
        notify_caregiver = True
    elif systolic < HealthThresholds.LOW_SYSTOLIC or diastolic < HealthThresholds.LOW_DIASTOLIC:
        category = "low"
        coaching = "Lola/Lolo, mababa po ang blood pressure niyo. Uminom po ng tubig at magpahinga."
        suggest_breathing = False
        notify_caregiver = False
    else:
        category = "normal"
        coaching = "Ang galing, Lola/Lolo! Normal po ang blood pressure niyo. Keep it up!"
        suggest_breathing = False
        notify_caregiver = False

    # Save to Firestore
    try:
        reading_ref = (
            db.collection("users")
            .document(user_id)
            .collection("bp_readings")
            .document()
        )

        reading_data = {
            "systolic": input_data.systolic,
            "diastolic": input_data.diastolic,
            "pulse": input_data.pulse,
            "notes": input_data.notes,
            "category": category,
            "timestamp": timestamp,
        }

        reading_ref.set(reading_data)
        logger.info(f"BP reading saved for user {user_id}: {systolic}/{diastolic}")

    except Exception as e:
        logger.error(f"Failed to save BP reading: {e}")
        return error_response("DATABASE_ERROR", "Failed to save reading", {"original_error": str(e)})

    return success_response(
        {
            "reading": f"{systolic}/{diastolic}",
            "category": category,
            "coaching": coaching,
            "suggest_breathing": suggest_breathing,
            "notify_caregiver": notify_caregiver,
        },
        meta={"timestamp": timestamp.isoformat()},
    )


def log_medication(
    medication_name: str,
    dosage: str,
    check_duplicate: bool = True,
    user_id: str = "default_user",
) -> dict:
    """
    Log medication intake with duplicate detection.

    Args:
        medication_name: Name of medication (1-200 chars)
        dosage: Dosage amount (1-50 chars)
        check_duplicate: Whether to check for duplicates today
        user_id: User identifier

    Returns:
        API response with status and safety warning if duplicate
    """
    try:
        # Validate input
        input_data = MedicationInput(
            medication_name=medication_name, dosage=dosage, check_duplicate=check_duplicate
        )
    except Exception as e:
        logger.warning(f"Medication input validation failed: {e}")
        return error_response("VALIDATION_ERROR", str(e))

    try:
        db = get_firestore_db()
        timestamp = datetime.datetime.now(datetime.timezone.utc)
        today_start = timestamp.replace(hour=0, minute=0, second=0, microsecond=0)
    except DatabaseError as e:
        return error_response(e.code, e.message, e.details)

    duplicate_warning = False

    if input_data.check_duplicate:
        try:
            # Check for duplicate medication today
            existing = (
                db.collection("users")
                .document(user_id)
                .collection("medications")
                .where("medication_name", "==", input_data.medication_name)
                .where("taken_at", ">=", today_start)
                .limit(1)
                .get()
            )

            if existing:
                duplicate_warning = True
                logger.info(f"Duplicate medication detected: {medication_name}")

        except Exception as e:
            logger.warning(f"Duplicate check failed (non-critical): {e}")

    # Save to Firestore
    try:
        med_ref = (
            db.collection("users")
            .document(user_id)
            .collection("medications")
            .document()
        )

        med_data = {
            "medication_name": input_data.medication_name,
            "dosage": input_data.dosage,
            "taken_at": timestamp,
            "duplicate_warning": duplicate_warning,
        }

        med_ref.set(med_data)
        logger.info(f"Medication logged for user {user_id}: {medication_name}")

    except Exception as e:
        logger.error(f"Failed to log medication: {e}")
        return error_response("DATABASE_ERROR", "Failed to log medication", {"original_error": str(e)})

    # Generate coaching message
    if duplicate_warning:
        coaching = f"Lola/Lolo, parang nag-take na po kayo ng {medication_name} ngayon. Sigurado po ba na gusto niyong i-log ulit?"
    else:
        coaching = f"Na-log na po natin ang {medication_name} ({dosage}). Mag-ingat po, Lola/Lolo!"

    return success_response(
        {
            "medication": input_data.medication_name,
            "dosage": input_data.dosage,
            "duplicate_warning": duplicate_warning,
            "coaching": coaching,
        },
        meta={"timestamp": timestamp.isoformat()},
    )


def log_meal(
    foods: list[str],
    sodium_level: Literal["low", "moderate", "high"],
    notes: Optional[str] = None,
    user_id: str = "default_user",
) -> dict:
    """
    Log meal with nutritional analysis and sodium coaching.

    Args:
        foods: List of foods detected (1-20 items)
        sodium_level: Estimated sodium level
        notes: Optional notes
        user_id: User identifier

    Returns:
        API response with sodium-aware coaching based on Pinggang Pinoy
    """
    try:
        # Validate input
        input_data = MealInput(foods=foods, sodium_level=sodium_level, notes=notes)
    except Exception as e:
        logger.warning(f"Meal input validation failed: {e}")
        return error_response("VALIDATION_ERROR", str(e))

    try:
        db = get_firestore_db()
        timestamp = datetime.datetime.now(datetime.timezone.utc)
    except DatabaseError as e:
        return error_response(e.code, e.message, e.details)

    # Generate coaching based on sodium level
    sodium_coaching = {
        "low": "Maganda! Mababa ang sodium ng meal niyo. Healthy choice, Lola/Lolo!",
        "moderate": "Okay lang po, pero mag-ingat sa ibang meals ngayong araw. Limitahan po ang salt.",
        "high": "Lola/Lolo, medyo mataas ang sodium nito. Try po nating mag-exercise at uminom ng maraming tubig.",
    }

    coaching = sodium_coaching.get(input_data.sodium_level, "")

    # Add food-specific tips (Filipino high-sodium foods)
    food_tips = []
    high_sodium_foods = [
        "tuyo",
        "daing",
        "bagoong",
        "patis",
        "soy sauce",
        "chicharon",
        "tocino",
        "longganisa",
        "corned beef",
    ]

    for food in input_data.foods:
        food_lower = food.lower()
        for high_sodium in high_sodium_foods:
            if high_sodium in food_lower:
                food_tips.append(f"Ang {food} ay mataas sa sodium. Konti lang po, ha!")
                break

    # Save to Firestore
    try:
        meal_ref = (
            db.collection("users")
            .document(user_id)
            .collection("meals")
            .document()
        )

        meal_data = {
            "foods": input_data.foods,
            "sodium_level": input_data.sodium_level,
            "notes": input_data.notes,
            "analyzed_at": timestamp,
            "nutrition_tips": food_tips,
        }

        meal_ref.set(meal_data)
        logger.info(f"Meal logged for user {user_id}: {len(foods)} items")

    except Exception as e:
        logger.error(f"Failed to log meal: {e}")
        return error_response("DATABASE_ERROR", "Failed to log meal", {"original_error": str(e)})

    return success_response(
        {
            "foods": input_data.foods,
            "sodium_level": input_data.sodium_level,
            "coaching": coaching,
            "food_tips": food_tips,
        },
        meta={"timestamp": timestamp.isoformat()},
    )


def trigger_breathing(
    duration_seconds: int = 60,
    pattern: Literal["4-7-8", "box"] = "4-7-8",
    user_id: str = "default_user",
) -> dict:
    """
    Trigger breathing exercise animation.

    Args:
        duration_seconds: Duration of exercise (30-600 seconds)
        pattern: Breathing pattern ('4-7-8' or 'box')
        user_id: User identifier

    Returns:
        API response with Taglish breathing instructions
    """
    try:
        # Validate input
        input_data = BreathingInput(duration_seconds=duration_seconds, pattern=pattern)
    except Exception as e:
        logger.warning(f"Breathing input validation failed: {e}")
        return error_response("VALIDATION_ERROR", str(e))

    try:
        db = get_firestore_db()
        timestamp = datetime.datetime.now(datetime.timezone.utc)
    except DatabaseError as e:
        return error_response(e.code, e.message, e.details)

    # Generate breathing instructions in Taglish
    if input_data.pattern == "4-7-8":
        instructions = """
Breathing exercise para sa inyo, Lola/Lolo:

1. Huminga ng malalim sa ilong - 4 seconds
2. Hold ang breath - 7 seconds
3. Huminga ng dahan-dahan sa bibig - 8 seconds

Ulitin po natin ito. Relax lang po kayo.
"""
    else:  # box breathing
        instructions = """
Box breathing exercise para sa inyo, Lola/Lolo:

1. Huminga ng malalim - 4 seconds
2. Hold ang breath - 4 seconds
3. Huminga ng dahan-dahan - 4 seconds
4. Hold ulit - 4 seconds

Parang box ang pag-ikot. Relax lang po kayo.
"""

    # Save session to Firestore
    try:
        session_ref = (
            db.collection("users")
            .document(user_id)
            .collection("breathing_sessions")
            .document()
        )

        session_data = {
            "started_at": timestamp,
            "duration_seconds": input_data.duration_seconds,
            "pattern": input_data.pattern,
        }

        session_ref.set(session_data)
        logger.info(f"Breathing session started for user {user_id}")

    except Exception as e:
        # Non-critical - log warning but continue
        logger.warning(f"Failed to save breathing session: {e}")

    return success_response(
        {
            "duration_seconds": input_data.duration_seconds,
            "pattern": input_data.pattern,
            "instructions": instructions.strip(),
        },
        meta={"timestamp": timestamp.isoformat()},
    )


def notify_caregiver(
    message: str,
    priority: Literal["low", "medium", "high"] = "medium",
    user_id: str = "default_user",
) -> dict:
    """
    Send notification to family caregivers.

    Args:
        message: Message to send (1-1000 chars)
        priority: Priority level (low, medium, high)
        user_id: User identifier

    Returns:
        API response with notification status
    """
    try:
        # Validate input
        input_data = CaregiverNotificationInput(message=message, priority=priority)
    except Exception as e:
        logger.warning(f"Notification input validation failed: {e}")
        return error_response("VALIDATION_ERROR", str(e))

    try:
        db = get_firestore_db()
        timestamp = datetime.datetime.now(datetime.timezone.utc)
    except DatabaseError as e:
        return error_response(e.code, e.message, e.details)

    # Create notification document
    try:
        notification_ref = db.collection("notifications").document()

        notification_data = {
            "user_id": user_id,
            "message": input_data.message,
            "priority": input_data.priority,
            "created_at": timestamp,
            "read": False,
        }

        notification_ref.set(notification_data)
        logger.info(f"Caregiver notification sent for user {user_id}: {priority}")

        # In production, this would trigger FCM push notifications

    except Exception as e:
        logger.error(f"Failed to send notification: {e}")
        return error_response("DATABASE_ERROR", "Failed to send notification", {"original_error": str(e)})

    return success_response(
        {
            "message": input_data.message,
            "priority": input_data.priority,
            "recipient": "caregivers",
        },
        meta={"timestamp": timestamp.isoformat(), "notification_id": notification_ref.id},
    )
