import React, { useState, useEffect, useMemo, useCallback, createContext, useContext, useRef } from "react";
import {
  Flame, UtensilsCrossed, Activity, Globe, Plus, Camera, Type as TypeIcon,
  Check, X, TrendingUp, Settings as SettingsIcon, ChevronRight, ChevronLeft, ChevronDown,
  Sunrise, Sun, Moon, Cookie, Footprints, Waves, Bike, PersonStanding,
  Lock, Loader2, Pencil, ScanLine, RotateCcw, Dumbbell, Anchor, Zap, Music2,
  RefreshCw, Target, ClipboardList, Image as ImageIcon, PlayCircle, MessageCircle, Send, Trash2, LogOut, Sparkles
} from "lucide-react";
import {
  ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip
} from "recharts";
import { supabase } from "./lib/supabaseClient";
import { initialLang, LANG_STORAGE_KEY } from "./Auth.jsx";

/* ============================== DESIGN TOKENS ============================== */
const TOKENS = {
  ink: "#22301C",
  inkSoft: "#54604B",
  paper: "#F2F0E2",
  paperRaised: "#FBFAF3",
  line: "#DAD6C2",
  herb: "#3F5D3A",
  herbDeep: "#2B4227",
  saffron: "#D9A441",
  saffronDeep: "#B8862F",
  clay: "#B5533C",
  fig: "#6B4059",
  cream: "#F8F5EC",
};

function injectFonts() {
  if (document.getElementById("nutripath-fonts")) return;
  const link = document.createElement("link");
  link.id = "nutripath-fonts";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&family=Work+Sans:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@400;500;600;700&display=swap";
  document.head.appendChild(link);
}

/* ============================== I18N ============================== */
const DICT = {
  en: {
    dir: "ltr", fontBody: "'Work Sans', sans-serif", fontDisplay: "'Fraunces', serif",
    appName: "YourBite", tagline: "Track every bite",
    nav_today: "Today", nav_reports: "Reports", nav_settings: "Settings",
    onb_title: "Let's set your path", onb_sub: "A few details so we can work out what your body needs.",
    onb_gender: "Gender", onb_male: "Male", onb_female: "Female",
    onb_age: "Age", onb_age_unit: "years",
    onb_weight: "Weight", onb_weight_unit: "kg",
    onb_height: "Height", onb_height_unit: "cm",
    onb_activity: "Activity level",
    act_sedentary: "Sedentary", act_sedentary_d: "Desk job, little walking",
    act_light: "Light", act_light_d: "On your feet some of the day (e.g. teacher, shop)",
    act_moderate: "Moderate", act_moderate_d: "On your feet most of the day, lots of walking",
    act_active: "Active", act_active_d: "Physical job (e.g. construction, delivery)",
    act_very: "Very active", act_very_d: "Very hard physical work, or a full-time athlete",
    onb_goal: "Goal", goal_lose: "Lose weight", goal_maintain: "Maintain weight", goal_gain: "Gain weight",
    goal_lean_gain: "Gain weight (muscle)", goal_lean_gain_sub: "Smaller surplus, higher protein — build muscle with less fat gain",
    goal_recomp: "Gain muscle & lose fat", goal_recomp_sub: "Small deficit, very high protein — body recomposition",
    onb_submit: "Calculate my plan", onb_edit_submit: "Save changes",
    onb_err: "Fill in every field with a realistic number before continuing.",
    today_remaining: "Remaining", today_target: "Daily target", today_consumed: "Eaten", today_burned: "Burned off",
    today_addMeal: "Log a meal", today_addExercise: "Log exercise",
    meal_breakfast: "Breakfast", meal_lunch: "Lunch", meal_dinner: "Dinner", meal_snack: "Snack",
    today_noMeals: "Nothing logged yet.",
    today_over: "You're past today's target.",
    today_overBody: "Log some movement below to work it back, or just carry on — one day doesn't undo a plan.",
    today_closeDay: "Close today", today_closed: "Day closed", today_reopen: "Day's locked in",
    macro_protein: "Protein", macro_carbs: "Carbs", macro_fat: "Fat",
    modal_addMeal: "Log a meal", tab_text: "Describe it", tab_photo: "Snap it",
    meal_type_label: "Which meal?", meal_name_ph: "e.g. grilled chicken with rice",
    meal_estimate: "Estimate calories", meal_estimating: "Estimating…",
    meal_continue: "Continue", meal_adjust_portions: "Adjust the amounts, then estimate calories.",
    meal_photo_take: "Take or choose a photo", meal_photo_retake: "Choose a different photo",
    meal_photo_analyzing: "Looking at your photo…",
    meal_result_edit: "Adjust the numbers if needed, then save.",
    meal_save: "Save meal", cancel: "Cancel",
    meal_ai_fail: "Couldn't estimate that one — enter the numbers yourself below.",
    ex_title: "Log exercise", ex_suggested: "Suggested, based on today's excess",
    ex_minutes: "minutes", ex_burns: "burns about", ex_logOneClick: "Log this",
    ex_manual: "Or log it yourself", ex_type: "Activity", ex_duration: "Duration (minutes)", ex_add: "Add",
    ex_by_duration: "By duration", ex_by_steps: "By steps", ex_steps_label: "Steps",
    ex_steps_est: "≈ {minutes} min · burns about {kcal} kcal",
    ex_walking: "Walking", ex_running: "Running", ex_cycling: "Cycling", ex_swimming: "Swimming",
    ex_where: "Where are you?", ex_tab_home: "At home", ex_tab_gym: "Gym",
    ex_treadmill: "Treadmill", ex_stationaryBike: "Stationary bike", ex_rowing: "Rowing machine",
    ex_weights: "Weight training", ex_jumpRope: "Jump rope", ex_hiit: "Bodyweight HIIT", ex_dancing: "Dancing",
    summary_title: "Today's summary", summary_under: "Right on plan.", summary_close_call: "Close to your target.",
    summary_over: "A bit over target — tomorrow's a fresh start.",
    summary_net: "Net calories", summary_meals: "Meals logged", summary_exercise: "Exercise logged", summary_done: "Done",
    summary_reopen: "Reopen to add more",
    reports_title: "Your progress", reports_7d: "Last 7 days", reports_month: "Last 30 days",
    reports_avg: "Average intake", reports_adherence: "Average adherence", reports_days: "Days tracked",
    reports_empty: "Close a few days to start seeing trends here.",
    reports_target_line: "Target", reports_net_bar: "Net calories",
    settings_title: "Settings", settings_language: "Language", settings_profile: "Your profile",
    settings_editProfile: "Edit profile & targets", settings_about: "About YourBite",
    settings_about_body: "YourBite is your personal nutrition and training coach. Log meals by typing, a live scan or a photo, get daily calorie and protein targets made for your body and goal, and follow a training plan built around you — so every bite and every workout moves you closer to your goal. YourBite gives guidance, not medical advice.",
    settings_credit: "Developed by Dr. Zheer Nawzad",
    settings_logout: "Log out",
    unit_kcal: "kcal",
    close: "Close",
    cache_frequent: "Your frequent meals", cache_suggestions: "You've logged this before",
    cache_tap: "tap to use instantly", cache_matched: "Matched a saved meal",
    cache_kurdish: "Kurdish dishes", cache_kurdish_matched: "From the Kurdish dish reference",
    cache_library: "Dishes", cache_library_matched: "From the dish library",
    weekdaysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    fab_meal: "Log a meal", fab_scan: "Live scan", fab_exercise: "Log exercise", quick_upload: "Upload",
    quick_name_ph: "e.g. 300g chicken, 1 plate rice",
    quick_need_amount: "Add an amount — e.g. 300g chicken, 1 whole chicken, 1 plate rice, 1 bowl mushroom soup.",
    quick_protein_ph: "Protein",
    quick_protein_unit: "g",
    quick_fail: "Couldn't estimate that — type the kcal yourself.",
    plan_free: "Free",
    plan_pro: "Pro",
    plan_proplus: "Pro+",
    up_title: "Upgrade YourBite",
    up_reason_scan: "You've used your 2 free live scans today.",
    up_reason_upload: "You've used your 2 free photo uploads today.",
    up_reason_trial: "Your 14-day free training plan has ended.",
    up_wait: "Or wait — your free scans come back in {t}.",
    up_hm: "{h}h {m}m",
    up_month: "IQD / month",
    up_pro_f1: "Unlimited live scan",
    up_pro_f2: "Unlimited photo upload",
    up_pro_f3: "Smart kcal, protein, carbs & fat",
    up_plus_f1: "Everything in Pro",
    up_plus_f2: "Training plan + protein guide",
    up_plus_f3: "AI personal trainer (5 questions a day)",
    up_current: "Your plan",
    up_pay_fib: "Pay {amount} IQD with FIB",
    up_open_fib: "Open FIB app",
    up_waiting: "Waiting for your payment… Pay in the FIB app, then come back here.",
    up_code: "Payment code",
    up_other_phone: "Paying from another phone? Scan this QR in the FIB app.",
    up_success: "Payment received! {plan} is active until {date}.",
    up_done: "Done",
    up_declined: "The payment was declined or expired. Please try again.",
    up_manual_title: "Send {amount} IQD with FIB",
    up_manual_body: "Open your FIB app, tap Transfer, and send to this code (or scan the QR):",
    up_copy: "Copy",
    up_copied: "Copied",
    up_manual_after: "After paying, send us the payment screenshot. We'll activate your plan quickly.",
    up_whatsapp: "Send screenshot on WhatsApp",
    up_err: "Something went wrong. Please try again.",
    quota_left: "Free today: {s} scans · {u} uploads left",
    quota_go_pro: "Go Pro",
    plan_title: "My plan",
    plan_active_until: "Active until {date}",
    plan_free_desc: "2 live scans + 2 photo uploads per day. Training plan free for 14 days.",
    plan_upgrade: "Upgrade",
    plan_extend: "Extend or change plan",
    trial_left: "Free training trial: {n} days left",
    trial_locked_title: "Your free training trial has ended",
    trial_locked_body: "Upgrade to Pro+ to keep using your training plan, protein guide and AI trainer. Your plan is saved and comes back exactly as it was.",
    trial_get_plus: "Get Pro+",
    trial_setup_note: "Training plans are free for 14 days, then part of Pro+.",
    admin_title: "Admin — activate a plan",
    admin_email: "User email",
    admin_days: "Days",
    admin_activate: "Activate",
    admin_ok: "Done — {email} is now {plan}{until}",
    admin_not_found: "No account with that email.",
    admin_subs_title: "Pro & Pro+ members",
    admin_subs_refresh: "Refresh",
    admin_subs_empty: "No one has an active paid plan right now.",
    admin_subs_left: "{n} days left",
    admin_subs_remove: "Remove",
    admin_subs_confirm: "Tap to confirm",
    log_title: "Today's log", log_all: "All", log_meals: "Meals", log_exercise_tab: "Exercise",
    log_empty: "Nothing logged yet.", log_view_future: "You can't log a day that hasn't happened yet.",
    log_delete: "Remove",
    scan_title: "Live scan", scan_point: "Point your camera at your plate and capture",
    scan_capture: "Capture", scan_analyzing: "Identifying what's on your plate…",
    scan_take: "Take a photo", scan_retake: "Retake",
    scan_add: "Add to log", scan_total: "Selected total", scan_tapHint: "Tap an item to leave it out",
    scan_noSelection: "Select at least one item first.", scan_fail: "Couldn't read that photo — try again.",
    scan_which_meal: "Log these as",
    nav_training: "Training",
    train_setup_title: "Build your program", train_setup_sub: "Tell us your goal and we'll put together a 4-week plan around it.",
    train_experience: "Experience level", train_exp_beginner: "Beginner", train_exp_intermediate: "Intermediate", train_exp_advanced: "Advanced",
    train_equipment: "Where will you train?", train_days: "Which days?", train_days_hint: "Pick your fixed training days",
    train_generate: "Generate my plan", train_generating: "Building your program…",
    train_err_days: "Pick at least one training day first.", train_err_generic: "Couldn't generate a plan — try again.",
    train_week: "Week", train_your_split: "Your split", train_progression: "This week's focus",
    prot_title: "Daily protein", prot_total: "Total", prot_per_kg: "{gkg} g per kg of body weight per day",
    sugg_mine: "Your meal",
    chat_left: "{n} of {max} questions left today",
    chat_limit_reached: "You've used your {max} questions for today. Your trainer is back in {t}.",
    weight_title: "Weight",
    weight_ph: "Today's weight (kg)",
    weight_save: "Save",
    weight_saved: "Saved — your calorie and protein targets were updated.",
    weight_err: "Enter a weight between 25 and 300 kg.",
    weight_since: "since {date}",
    weight_per_week: "kg per week",
    weight_hint: "Weigh yourself once a week, in the morning before eating. Your targets update automatically.",
    weight_fast_loss: "You're losing more than 1% of your weight a week — eat a little more to protect your muscle.",
    weight_wrong_lose: "Your weight is going up while your goal is to lose — check your portions and log every meal.",
    weight_wrong_gain: "Your weight is going down while your goal is to gain — eat a little more each day.",
    weight_fast_gain: "You're gaining faster than 0.5 kg a week — slow down a little to gain less fat.",
    settings_privacy: "Privacy Policy",
    settings_terms: "Terms of Service",
    today_over_word: "over",
    save_failed: "Couldn't save — check your internet and try again.",
    log_delete_q: "Delete?",
    ex_err_minutes: "Enter between 1 and 600 minutes.",
    summary_too_low: "You ate a lot less than your target. Very low days can cost muscle and energy — try to eat closer to your target.",
    reports_avg_protein: "Avg protein",
    settings_delete: "Delete my account",
    settings_delete_title: "Delete your account?",
    settings_delete_body: "This permanently deletes your account and all your meals, workouts, plans and chat. It can't be undone.",
    settings_delete_confirm: "Yes, delete everything",
    onb_waist: "Waist (optional)",
    onb_waist_hint: "Measure around your belly button. It helps us judge belly fat better than weight alone.",
    onb_activity_hint: "Your normal day, NOT counting workouts — workouts you log are added on top.",
    goal_lose_sub: "Calorie deficit — about 0.5 kg less per week",
    goal_maintain_sub: "Keep your current weight",
    goal_gain_sub: "Bigger surplus — faster weight gain, but more fat too",
    goal_warn_under: "Your BMI is {bmi} (underweight). Losing weight isn't healthy for you — choose Maintain or Gain weight (muscle).",
    goal_warn_gain_high: "Your BMI is {bmi}. Plain weight gain would add mostly fat — Gain weight (muscle) or Gain muscle & lose fat suits you better.",
    goal_warn_teen: "Under 18: we keep the calorie deficit small so your body can keep growing.",
    onb_preview: "Your daily target: {kcal} kcal · {p}g protein",
    onb_preview_sub: "Maintenance ~{tdee} kcal · BMI {bmi}",
    train_injury: "Any injuries or pain? (optional)",
    train_injury_hint: "We'll avoid exercises that stress these areas.",
    injury_none: "No injuries",
    injury_knees: "Knees",
    injury_lowerBack: "Lower back",
    injury_shoulders: "Shoulders",
    injury_wrists: "Wrists / elbows",
    injury_neck: "Neck",
    train_session: "How long is each workout?",
    unit_sec: "sec",
    train_rest_between: "Rest",
    train_warmup: "Warm-up",
    train_goal_changed: "Your goal has changed since this plan was made. Build a new plan so your training matches your new goal.",
    muscle_chest: "Chest",
    muscle_back: "Back",
    muscle_shoulders: "Shoulders",
    muscle_biceps: "Biceps",
    muscle_triceps: "Triceps",
    muscle_legs: "Legs",
    muscle_glutes: "Glutes",
    muscle_calves: "Calves",
    muscle_core: "Abs / Core",
    muscle_cardio: "Cardio",
    prot_food_title: "From food",
    prot_supp_explain: "You need {total}g of protein a day. Your {supp} gives you {s}g ({servings} × {per}g), so you only need {food}g from food — split over your meals below.",
    prot_supp_covers: "You need {total}g of protein a day. Your {supp} already gives you {s}g, which covers all of it — eat normal meals for your calories.",
    prot_why_lose: "Higher protein protects your muscle while you lose fat.",
    prot_why_maintain: "Enough to keep your muscle and recover from training.",
    prot_why_gain: "Gives your muscles what they need to grow with your extra calories.",
    prot_why_leanGain: "Extra protein so your calorie surplus goes to muscle, not fat.",
    prot_why_recomp: "Very high protein lets you build muscle while losing fat.",
    train_sets: "sets", train_reps: "reps", 
    train_rest_today: "Rest today — move this workout to tomorrow", train_rest_undo: "Undo",
    train_rest_note: "Rest day. Your schedule moves one day later, so today's workout is tomorrow.",
    train_today_workout: "Today's workout", train_mark_complete: "Mark complete", train_workout_completed: "Completed today",
    train_workout_duration_label: "How long was your session? (minutes)", 
    train_regenerate: "Generate a new plan", train_regenerate_confirm: "This replaces your current plan — continue?",
    train_plan_done: "You've completed this 4-week plan — nice work. Ready for the next one?",
    train_started: "Started", train_safety_note: "Guidance only, not a substitute for a trainer or doctor — stop if anything hurts.",
    train_bmi_note: "Based on your height and weight (BMI {bmi}), many coaches would suggest a fat-loss focus first — but BMI can't tell muscle from fat, so this can be misleading for a muscular build. Enter your waist measurement for a more accurate check:",
    train_waist_placeholder: "Waist (cm)", train_waist_save: "Check",
    train_whtr_ok: "Your waist-to-height ratio looks healthy for your build — muscle-building is a reasonable goal.",
    train_whtr_note: "Based on your waist-to-height ratio ({ratio}), many coaches would suggest starting with a fat-loss focus before a muscle-building phase — you can still choose either.",
    train_focus: "Focus area (optional)", train_focus_hint: "Pick as many as you like — we'll push those areas harder in your program.",
    train_focus_whole: "Whole body", train_focus_shoulders: "Shoulders", train_focus_arms: "Arms",
    train_focus_chest: "Chest", train_focus_back: "Back", train_focus_core: "Core / Abs", train_focus_legs: "Legs & Glutes",
    train_focus_badge: "Extra focus",
    train_watch_how: "Watch how it's done",
    train_swap_action: "Swap this exercise", train_swap_title: "Swap exercise",
    train_swap_sub: "Alternatives for", train_swap_loading: "Finding alternatives…",
    train_swap_fail: "Couldn't load alternatives — try again.",
    train_supplement: "Do you use a protein supplement?", train_supplement_none: "No",
    train_supplement_whey: "Whey protein", train_supplement_gainer: "Mass gainer",
    train_supplement_servings: "Servings per day",
    train_supplement_note: "Prefilled with typical values — edit protein/calories per serving to match your product's actual label.",
    train_supplement_protein_label: "Protein/serving (g)", train_supplement_calories_label: "Calories/serving",
    train_chat_title: "Ask your trainer",
    train_chat_disclaimer: "General fitness guidance, not a substitute for a doctor or physical therapist.",
    train_chat_intro: "Ask anything about your plan, exercise form, or nutrition.",
    train_chat_typing: "Typing…", train_chat_placeholder: "Type your question…",
    train_chat_error: "Couldn't get a reply — try again.",
    train_translating: "Updating your plan to match your language…",
  },
  ar: {
    dir: "rtl", fontBody: "'Noto Kufi Arabic', sans-serif", fontDisplay: "'Noto Kufi Arabic', sans-serif",
    appName: "يور بايت", tagline: "تتبّع كل قضمة",
    nav_today: "اليوم", nav_reports: "التقارير", nav_settings: "الإعدادات",
    onb_title: "لنحدد مسارك", onb_sub: "بعض التفاصيل لنحسب ما يحتاجه جسمك.",
    onb_gender: "الجنس", onb_male: "ذكر", onb_female: "أنثى",
    onb_age: "العمر", onb_age_unit: "سنة",
    onb_weight: "الوزن", onb_weight_unit: "كغم",
    onb_height: "الطول", onb_height_unit: "سم",
    onb_activity: "مستوى النشاط",
    act_sedentary: "خامل", act_sedentary_d: "عمل مكتبي، مشي قليل",
    act_light: "خفيف", act_light_d: "واقف جزءًا من اليوم (مثل معلم، متجر)",
    act_moderate: "متوسط", act_moderate_d: "واقف معظم اليوم مع مشي كثير",
    act_active: "نشيط", act_active_d: "عمل بدني (مثل البناء أو التوصيل)",
    act_very: "نشيط جدًا", act_very_d: "عمل بدني شاق جدًا أو رياضي محترف",
    onb_goal: "الهدف", goal_lose: "إنقاص الوزن", goal_maintain: "الحفاظ على الوزن", goal_gain: "زيادة الوزن",
    goal_lean_gain: "زيادة الوزن (عضلات)", goal_lean_gain_sub: "فائض أقل وبروتين أعلى — بناء عضلات بدهون أقل",
    goal_recomp: "بناء عضلات وخسارة دهون معًا", goal_recomp_sub: "عجز بسيط وبروتين عالٍ جدًا — إعادة تكوين الجسم",
    onb_submit: "احسب خطتي", onb_edit_submit: "حفظ التغييرات",
    onb_err: "الرجاء تعبئة جميع الحقول بأرقام واقعية قبل المتابعة.",
    today_remaining: "المتبقي", today_target: "الهدف اليومي", today_consumed: "المتناول", today_burned: "المحروق",
    today_addMeal: "تسجيل وجبة", today_addExercise: "تسجيل تمرين",
    meal_breakfast: "فطور", meal_lunch: "غداء", meal_dinner: "عشاء", meal_snack: "وجبة خفيفة",
    today_noMeals: "لم تُسجَّل أي وجبة بعد.",
    today_over: "تجاوزت هدف اليوم.",
    today_overBody: "سجّل بعض النشاط أدناه لتعويضه، أو تابع يومك — يوم واحد لا يُلغي الخطة.",
    today_closeDay: "إغلاق اليوم", today_closed: "أُغلق اليوم", today_reopen: "اليوم مقفل",
    macro_protein: "بروتين", macro_carbs: "كربوهيدرات", macro_fat: "دهون",
    modal_addMeal: "تسجيل وجبة", tab_text: "اكتب وصفها", tab_photo: "صوّرها",
    meal_type_label: "أي وجبة؟", meal_name_ph: "مثال: دجاج مشوي مع أرز",
    meal_estimate: "تقدير السعرات", meal_estimating: "جارٍ التقدير…",
    meal_continue: "متابعة", meal_adjust_portions: "عدّل الكميات، ثم قدّر السعرات.",
    meal_photo_take: "التقط أو اختر صورة", meal_photo_retake: "اختر صورة أخرى",
    meal_photo_analyzing: "جارٍ تحليل صورتك…",
    meal_result_edit: "عدّل الأرقام إذا لزم، ثم احفظ.",
    meal_save: "حفظ الوجبة", cancel: "إلغاء",
    meal_ai_fail: "تعذّر تقدير هذه — أدخل الأرقام بنفسك أدناه.",
    ex_title: "تسجيل تمرين", ex_suggested: "مقترح بحسب فائض اليوم",
    ex_minutes: "دقيقة", ex_burns: "يحرق تقريبًا", ex_logOneClick: "تسجيل",
    ex_manual: "أو سجّله بنفسك", ex_type: "النشاط", ex_duration: "المدة (دقائق)", ex_add: "إضافة",
    ex_by_duration: "حسب المدة", ex_by_steps: "حسب الخطوات", ex_steps_label: "الخطوات",
    ex_steps_est: "≈ {minutes} د · يحرق حوالي {kcal} سعرة",
    ex_walking: "مشي", ex_running: "جري", ex_cycling: "دراجة", ex_swimming: "سباحة",
    ex_where: "أين أنت؟", ex_tab_home: "في المنزل", ex_tab_gym: "الصالة الرياضية",
    ex_treadmill: "جهاز الجري", ex_stationaryBike: "دراجة ثابتة", ex_rowing: "جهاز التجديف",
    ex_weights: "تمارين الأثقال", ex_jumpRope: "نط الحبل", ex_hiit: "تمارين عالية الشدة بوزن الجسم", ex_dancing: "رقص",
    summary_title: "ملخص اليوم", summary_under: "ضمن الخطة تمامًا.", summary_close_call: "قريب جدًا من هدفك.",
    summary_over: "تجاوزت الهدف قليلًا — غدًا بداية جديدة.",
    summary_net: "السعرات الصافية", summary_meals: "الوجبات المسجَّلة", summary_exercise: "التمارين المسجَّلة", summary_done: "تم",
    summary_reopen: "إعادة الفتح لإضافة المزيد",
    reports_title: "تقدّمك", reports_7d: "آخر ٧ أيام", reports_month: "آخر 30 يومًا",
    reports_avg: "متوسط المتناول", reports_adherence: "متوسط الالتزام", reports_days: "أيام مُتابَعة",
    reports_empty: "أغلق بضعة أيام لتبدأ رؤية الاتجاهات هنا.",
    reports_target_line: "الهدف", reports_net_bar: "السعرات الصافية",
    settings_title: "الإعدادات", settings_language: "اللغة", settings_profile: "ملفك",
    settings_editProfile: "تعديل الملف والأهداف", settings_about: "عن يور بايت",
    settings_about_body: "يور بايت هو مدربك الشخصي للتغذية والتمارين. سجّل وجباتك بالكتابة أو بالمسح المباشر أو بصورة، واحصل على أهداف يومية للسعرات والبروتين مصممة لجسمك وهدفك، واتبع خطة تدريب مبنية عليك — لتقرّبك كل لقمة وكل تمرين من هدفك. يقدّم يور بايت إرشادات وليس استشارة طبية.",
    settings_credit: "تطوير د. زير نوزاد",
    settings_logout: "تسجيل الخروج",
    unit_kcal: "سعرة",
    close: "إغلاق",
    cache_frequent: "وجباتك المتكررة", cache_suggestions: "سبق أن سجّلت هذه",
    cache_tap: "اضغط للاستخدام فورًا", cache_matched: "طابقت وجبة محفوظة",
    cache_kurdish: "أطباق كردية", cache_kurdish_matched: "من مرجع الأطباق الكردية",
    cache_library: "أطباق", cache_library_matched: "من مكتبة الأطباق",
    weekdaysShort: ["إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت", "أحد"],
    months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    fab_meal: "تسجيل وجبة", fab_scan: "مسح مباشر", fab_exercise: "تسجيل تمرين", quick_upload: "رفع صورة",
    quick_name_ph: "مثال: 300 غ دجاج، صحن رز",
    quick_need_amount: "أضف الكمية — مثال: 300 غ دجاج، دجاجة كاملة، صحن رز، وعاء شوربة فطر.",
    quick_protein_ph: "بروتين",
    quick_protein_unit: "غ",
    quick_fail: "تعذّر التقدير — اكتب السعرات بنفسك.",
    plan_free: "مجاني",
    plan_pro: "Pro",
    plan_proplus: "⁦Pro+⁩",
    up_title: "ترقية YourBite",
    up_reason_scan: "لقد استخدمت المسحين المباشرين المجانيين لهذا اليوم.",
    up_reason_upload: "لقد استخدمت رفع الصورتين المجانيتين لهذا اليوم.",
    up_reason_trial: "انتهت خطة التدريب المجانية لمدة 14 يومًا.",
    up_wait: "أو انتظر — تعود مسوحاتك المجانية بعد {t}.",
    up_hm: "{h} س {m} د",
    up_month: "دينار / شهر",
    up_pro_f1: "مسح مباشر بلا حدود",
    up_pro_f2: "رفع صور بلا حدود",
    up_pro_f3: "حساب ذكي للسعرات والبروتين والكربوهيدرات والدهون",
    up_plus_f1: "كل ما في Pro",
    up_plus_f2: "خطة تدريب + دليل البروتين",
    up_plus_f3: "مدرب شخصي ذكي (5 أسئلة يوميًا)",
    up_current: "خطتك",
    up_pay_fib: "ادفع {amount} دينار عبر FIB",
    up_open_fib: "افتح تطبيق FIB",
    up_waiting: "بانتظار الدفع… ادفع في تطبيق FIB ثم ارجع هنا.",
    up_code: "رمز الدفع",
    up_other_phone: "تدفع من هاتف آخر؟ امسح هذا الرمز في تطبيق FIB.",
    up_success: "تم استلام الدفع! {plan} مفعّل حتى {date}.",
    up_done: "تم",
    up_declined: "تم رفض الدفع أو انتهت صلاحيته. حاول مرة أخرى.",
    up_manual_title: "أرسل {amount} دينار عبر FIB",
    up_manual_body: "افتح تطبيق FIB، اضغط تحويل، وأرسل إلى هذا الرمز (أو امسح الرمز):",
    up_copy: "نسخ",
    up_copied: "تم النسخ",
    up_manual_after: "بعد الدفع أرسل لنا صورة الدفع وسنفعّل خطتك بسرعة.",
    up_whatsapp: "أرسل الصورة عبر واتساب",
    up_err: "حدث خطأ. حاول مرة أخرى.",
    quota_left: "المتبقي مجانًا اليوم: {s} مسح · {u} رفع",
    quota_go_pro: "اشترك Pro",
    plan_title: "خطتي",
    plan_active_until: "مفعّل حتى {date}",
    plan_free_desc: "مسحان مباشران + رفع صورتين يوميًا. خطة التدريب مجانية لمدة 14 يومًا.",
    plan_upgrade: "ترقية",
    plan_extend: "تمديد أو تغيير الخطة",
    trial_left: "تجربة التدريب المجانية: بقي {n} يوم",
    trial_locked_title: "انتهت تجربة التدريب المجانية",
    trial_locked_body: "اشترك في ⁦Pro+⁩ لتواصل استخدام خطة التدريب ودليل البروتين والمدرب الذكي. خطتك محفوظة وستعود كما كانت تمامًا.",
    trial_get_plus: "اشترك ⁦Pro+⁩",
    trial_setup_note: "خطط التدريب مجانية لمدة 14 يومًا، ثم ضمن ⁦Pro+⁩.",
    admin_title: "المشرف — تفعيل خطة",
    admin_email: "بريد المستخدم",
    admin_days: "أيام",
    admin_activate: "تفعيل",
    admin_ok: "تم — {email} الآن على {plan}{until}",
    admin_not_found: "لا يوجد حساب بهذا البريد.",
    admin_subs_title: "مشتركو Pro و Pro+",
    admin_subs_refresh: "تحديث",
    admin_subs_empty: "لا يوجد أحد على خطة مدفوعة حاليًا.",
    admin_subs_left: "متبقٍ {n} يوم",
    admin_subs_remove: "إزالة",
    admin_subs_confirm: "اضغط للتأكيد",
    log_title: "سجلّ اليوم", log_all: "الكل", log_meals: "الوجبات", log_exercise_tab: "التمارين",
    log_empty: "لم يُسجَّل أي شيء بعد.", log_view_future: "لا يمكنك تسجيل يوم لم يأتِ بعد.",
    log_delete: "إزالة",
    scan_title: "مسح مباشر", scan_point: "وجّه الكاميرا إلى طبقك ثم التقط",
    scan_capture: "التقاط", scan_analyzing: "جارٍ التعرّف على طبقك…",
    scan_take: "التقط صورة", scan_retake: "إعادة الالتقاط",
    scan_add: "إضافة إلى السجل", scan_total: "مجموع المحدَّد", scan_tapHint: "اضغط على عنصر لاستبعاده",
    scan_noSelection: "اختر عنصرًا واحدًا على الأقل.", scan_fail: "تعذّرت قراءة الصورة — حاول مجددًا.",
    scan_which_meal: "سجّلها كـ",
    nav_training: "التدريب",
    train_setup_title: "جهّز برنامجك", train_setup_sub: "أخبرنا هدفك وسنضع لك خطة مدتها 4 أسابيع.",
    train_experience: "مستوى الخبرة", train_exp_beginner: "مبتدئ", train_exp_intermediate: "متوسط", train_exp_advanced: "متقدّم",
    train_equipment: "أين ستتدرب؟", train_days: "أي أيام؟", train_days_hint: "اختر أيام تدريبك الثابتة",
    train_generate: "أنشئ خطتي", train_generating: "جارٍ بناء برنامجك…",
    train_err_days: "اختر يوم تدريب واحدًا على الأقل أولًا.", train_err_generic: "تعذّر إنشاء خطة — حاول مجددًا.",
    train_week: "الأسبوع", train_your_split: "تقسيمتك", train_progression: "تركيز هذا الأسبوع",
    prot_title: "البروتين اليومي", prot_total: "المجموع", prot_per_kg: "{gkg} غ لكل كغ من وزن الجسم يوميًا",
    sugg_mine: "وجبتك",
    chat_left: "تبقّى {n} من {max} أسئلة اليوم",
    chat_limit_reached: "استخدمت أسئلتك الـ{max} لهذا اليوم. يعود مدربك بعد {t}.",
    weight_title: "الوزن",
    weight_ph: "وزن اليوم (كغ)",
    weight_save: "حفظ",
    weight_saved: "تم الحفظ — تم تحديث أهداف السعرات والبروتين.",
    weight_err: "أدخل وزنًا بين 25 و300 كغ.",
    weight_since: "منذ {date}",
    weight_per_week: "كغ أسبوعيًا",
    weight_hint: "زِن نفسك مرة أسبوعيًا صباحًا قبل الأكل. تتحدث أهدافك تلقائيًا.",
    weight_fast_loss: "تخسر أكثر من 1% من وزنك أسبوعيًا — كُل أكثر قليلًا لحماية عضلاتك.",
    weight_wrong_lose: "وزنك يزيد بينما هدفك الخسارة — راجع كمياتك وسجّل كل وجبة.",
    weight_wrong_gain: "وزنك ينخفض بينما هدفك الزيادة — كُل أكثر قليلًا كل يوم.",
    weight_fast_gain: "تزيد أسرع من 0.5 كغ أسبوعيًا — خفّف قليلًا لتكسب دهونًا أقل.",
    settings_privacy: "سياسة الخصوصية",
    settings_terms: "شروط الاستخدام",
    today_over_word: "زيادة",
    save_failed: "تعذّر الحفظ — تحقق من الإنترنت وحاول مجددًا.",
    log_delete_q: "حذف؟",
    ex_err_minutes: "أدخل بين 1 و600 دقيقة.",
    summary_too_low: "أكلت أقل بكثير من هدفك. الأيام منخفضة السعرات جدًا قد تُفقدك العضل والطاقة — حاول الاقتراب من هدفك.",
    reports_avg_protein: "متوسط البروتين",
    settings_delete: "حذف حسابي",
    settings_delete_title: "حذف حسابك؟",
    settings_delete_body: "سيؤدي هذا إلى حذف حسابك وكل وجباتك وتمارينك وخططك ومحادثاتك نهائيًا. لا يمكن التراجع عن ذلك.",
    settings_delete_confirm: "نعم، احذف كل شيء",
    onb_waist: "محيط الخصر (اختياري)",
    onb_waist_hint: "قِسه حول السرّة. يساعدنا على تقدير دهون البطن أفضل من الوزن وحده.",
    onb_activity_hint: "يومك العادي دون احتساب التمارين — التمارين التي تسجّلها تُضاف فوقه.",
    goal_lose_sub: "عجز في السعرات — حوالي 0.5 كغ أقل أسبوعيًا",
    goal_maintain_sub: "حافظ على وزنك الحالي",
    goal_gain_sub: "فائض أكبر — زيادة أسرع في الوزن مع دهون أكثر",
    goal_warn_under: "مؤشر كتلة جسمك {bmi} (نقص في الوزن). خسارة الوزن ليست صحية لك — اختر الحفاظ على الوزن أو زيادة الوزن (عضل).",
    goal_warn_gain_high: "مؤشر كتلة جسمك {bmi}. زيادة الوزن العادية ستضيف دهونًا في الغالب — زيادة الوزن (عضل) أو بناء العضل مع خسارة الدهون أنسب لك.",
    goal_warn_teen: "أقل من 18 عامًا: نُبقي عجز السعرات صغيرًا حتى يواصل جسمك النمو.",
    onb_preview: "هدفك اليومي: {kcal} سعرة · {p} غ بروتين",
    onb_preview_sub: "سعرات الثبات ~{tdee} · مؤشر الكتلة {bmi}",
    train_injury: "هل لديك إصابة أو ألم؟ (اختياري)",
    train_injury_hint: "سنتجنب التمارين التي تضغط على هذه المناطق.",
    injury_none: "لا توجد إصابات",
    injury_knees: "الركبتان",
    injury_lowerBack: "أسفل الظهر",
    injury_shoulders: "الكتفان",
    injury_wrists: "المعصمان / المرفقان",
    injury_neck: "الرقبة",
    train_session: "كم مدة كل تمرين؟",
    unit_sec: "ث",
    train_rest_between: "راحة",
    train_warmup: "الإحماء",
    train_goal_changed: "تغيّر هدفك منذ إنشاء هذه الخطة. أنشئ خطة جديدة لتناسب هدفك الجديد.",
    muscle_chest: "الصدر",
    muscle_back: "الظهر",
    muscle_shoulders: "الأكتاف",
    muscle_biceps: "البايسبس",
    muscle_triceps: "الترايسبس",
    muscle_legs: "الأرجل",
    muscle_glutes: "الأرداف",
    muscle_calves: "بطة الساق",
    muscle_core: "البطن",
    muscle_cardio: "كارديو",
    prot_food_title: "من الطعام",
    prot_supp_explain: "تحتاج {total} غ من البروتين يوميًا. يعطيك {supp} {s} غ ({servings} × {per} غ)، لذلك تحتاج فقط {food} غ من الطعام — موزعة على وجباتك أدناه.",
    prot_supp_covers: "تحتاج {total} غ من البروتين يوميًا. يعطيك {supp} {s} غ وهذا يغطي الكمية كلها — تناول وجبات عادية لسعراتك.",
    prot_why_lose: "البروتين العالي يحمي عضلاتك أثناء خسارة الدهون.",
    prot_why_maintain: "كمية كافية للحفاظ على عضلاتك والتعافي من التمارين.",
    prot_why_gain: "يمنح عضلاتك ما تحتاجه للنمو مع السعرات الإضافية.",
    prot_why_leanGain: "بروتين إضافي ليذهب فائض السعرات إلى العضلات لا إلى الدهون.",
    prot_why_recomp: "بروتين عالٍ جدًا يتيح لك بناء العضلات مع خسارة الدهون.",
    train_sets: "مجموعات", train_reps: "تكرارات", 
    train_rest_today: "راحة اليوم — انقل هذا التمرين إلى الغد", train_rest_undo: "تراجع",
    train_rest_note: "يوم راحة. يتأخر جدولك يومًا واحدًا، لذا يصبح تمرين اليوم غدًا.",
    train_today_workout: "تمرين اليوم", train_mark_complete: "وضع علامة مكتمل", train_workout_completed: "أُنجز اليوم",
    train_workout_duration_label: "كم استغرقت الحصة؟ (دقائق)", 
    train_regenerate: "إنشاء خطة جديدة", train_regenerate_confirm: "سيستبدل هذا خطتك الحالية — متابعة؟",
    train_plan_done: "أكملت خطة الأسابيع الأربعة — عمل رائع. جاهز للتالية؟",
    train_started: "بدأت في", train_safety_note: "إرشادات عامة فقط، لا تغني عن مدرّب أو طبيب — توقف إذا شعرت بألم.",
    train_bmi_note: "استنادًا إلى طولك ووزنك (مؤشر كتلة الجسم {bmi})، ينصح كثير من المدرّبين بالتركيز على خسارة الدهون أولًا — لكن هذا المؤشر لا يميّز العضلات عن الدهون، لذا قد يكون مضلِّلًا لمن لديه بنية عضلية. أدخل محيط خصرك لفحص أدق:",
    train_waist_placeholder: "محيط الخصر (سم)", train_waist_save: "تحقّق",
    train_whtr_ok: "نسبة محيط خصرك إلى طولك تبدو صحية لبنيتك — بناء العضلات هدف معقول.",
    train_whtr_note: "استنادًا إلى نسبة محيط الخصر إلى الطول ({ratio})، ينصح كثير من المدرّبين بالبدء بالتركيز على خسارة الدهون قبل مرحلة بناء العضلات — ويمكنك اختيار أيٍّ منهما.",
    train_focus: "منطقة التركيز (اختياري)", train_focus_hint: "اختر ما تشاء منها — سنجعل تدريب هذه المناطق أصعب في برنامجك.",
    train_focus_whole: "كامل الجسم", train_focus_shoulders: "الأكتاف", train_focus_arms: "الذراعان",
    train_focus_chest: "الصدر", train_focus_back: "الظهر", train_focus_core: "البطن / المنتصف", train_focus_legs: "الأرجل والمؤخرة",
    train_focus_badge: "تركيز إضافي",
    train_watch_how: "شاهد طريقة الأداء",
    train_swap_action: "استبدال هذا التمرين", train_swap_title: "استبدال التمرين",
    train_swap_sub: "بدائل لتمرين", train_swap_loading: "جارٍ البحث عن بدائل…",
    train_swap_fail: "تعذّر تحميل البدائل — حاول مجددًا.",
    train_supplement: "هل تستخدم مكمّل بروتين؟", train_supplement_none: "لا",
    train_supplement_whey: "بروتين واي (Whey)", train_supplement_gainer: "مكمّل زيادة الوزن (Gainer)",
    train_supplement_servings: "عدد الجرعات يوميًا",
    train_supplement_note: "معبّأة مسبقًا بقيم نموذجية — عدّل البروتين والسعرات لكل جرعة لتطابق ملصق منتجك الفعلي.",
    train_supplement_protein_label: "بروتين/الجرعة (غ)", train_supplement_calories_label: "سعرات/الجرعة",
    train_chat_title: "اسأل مدربك",
    train_chat_disclaimer: "إرشادات لياقة عامة، وليست بديلاً عن طبيب أو أخصائي علاج طبيعي.",
    train_chat_intro: "اسأل أي شيء عن خطتك، أو أداء التمرين، أو التغذية.",
    train_chat_typing: "يكتب…", train_chat_placeholder: "اكتب سؤالك…",
    train_chat_error: "تعذّر الحصول على رد — حاول مجددًا.",
    train_translating: "جارٍ تحديث خطتك لتطابق لغتك…",
  },
  ckb: {
    dir: "rtl", fontBody: "'Noto Kufi Arabic', sans-serif", fontDisplay: "'Noto Kufi Arabic', sans-serif",
    appName: "یۆر بایت", tagline: "هەموو پارووەیەک بژمێرە",
    nav_today: "ئەمڕۆ", nav_reports: "ڕاپۆرت", nav_settings: "ڕێکخستن",
    onb_title: "با ڕێچکەکەت دیاری بکەین", onb_sub: "چەند زانیارییەک بۆ ئەوەی بزانین لەشت چیی پێویستە.",
    onb_gender: "ڕەگەز", onb_male: "نێر", onb_female: "مێ",
    onb_age: "تەمەن", onb_age_unit: "ساڵ",
    onb_weight: "کێش", onb_weight_unit: "کیلۆگرام",
    onb_height: "باڵا", onb_height_unit: "سانتیمەتر",
    onb_activity: "ئاستی چالاکی",
    act_sedentary: "کەم‌جووڵە", act_sedentary_d: "کاری مێز، کەم ڕۆیشتن",
    act_light: "سووک", act_light_d: "بەشێک لە ڕۆژ بە پێوەیت (وەک مامۆستا، دوکان)",
    act_moderate: "مامناوەند", act_moderate_d: "زۆربەی ڕۆژ بە پێوەیت و زۆر دەڕۆیت",
    act_active: "چالاک", act_active_d: "کاری جەستەیی (وەک بیناسازی، گەیاندن)",
    act_very: "زۆر چالاک", act_very_d: "کاری جەستەیی زۆر قورس، یان وەرزشوانی پیشەیی",
    onb_goal: "ئامانج", goal_lose: "کەمکردنەوەی کێش", goal_maintain: "پاراستنی کێش", goal_gain: "زیادکردنی کێش",
    goal_lean_gain: "زیادکردنی کێش (ماسولکە)", goal_lean_gain_sub: "زیادەیەکی کەمتر و پرۆتینی زیاتر — بنیادنانی ماسولکە بە چەوری کەمتر",
    goal_recomp: "بنیادنانی ماسولکە و کەمکردنەوەی چەوری پێکەوە", goal_recomp_sub: "کەمبوونەوەیەکی بچووک و پرۆتینی زۆر بەرز — دووبارە پێکهاتەی لەش",
    onb_submit: "پلانەکەم دەربکەوێت", onb_edit_submit: "پاشەکەوتکردنی گۆڕانکاری",
    onb_err: "تکایە هەموو خانەکان بە ژمارەی ڕاست پڕبکەوە بەر لە بەردەوامبوون.",
    today_remaining: "ماوە", today_target: "ئامانجی ڕۆژانە", today_consumed: "خواردراو", today_burned: "سووتێنراو",
    today_addMeal: "تۆمارکردنی خواردن", today_addExercise: "تۆمارکردنی ڕاهێنان",
    meal_breakfast: "نانی بەیانی", meal_lunch: "نیوەڕۆ", meal_dinner: "شێو", meal_snack: "خواردنی سووک",
    today_noMeals: "هێشتا هیچ خواردنێک تۆمار نەکراوە.",
    today_over: "لە ئامانجی ئەمڕۆ تێپەڕیت.",
    today_overBody: "کەمێک جووڵە لە خوارەوە تۆمار بکە بۆ جوابدانەوەی، یان ڕۆژەکەت بەردەوام بکە — یەک ڕۆژ پلانەکە پووچ ناکاتەوە.",
    today_closeDay: "داخستنی ئەمڕۆ", today_closed: "ڕۆژ داخرا", today_reopen: "ڕۆژەکە قفڵ کراوە",
    macro_protein: "پرۆتین", macro_carbs: "کاربۆهایدرات", macro_fat: "چەوری",
    modal_addMeal: "تۆمارکردنی خواردن", tab_text: "وەسفی بکە", tab_photo: "وێنەی بگرە",
    meal_type_label: "کام خواردن؟", meal_name_ph: "بۆ نموونە: مریشکی برژاو لەگەڵ برنج",
    meal_estimate: "خەمڵاندنی کالۆری", meal_estimating: "خەمڵاندن…",
    meal_continue: "بەردەوامبوون", meal_adjust_portions: "بڕەکان ڕێک بخە، پاشان کالۆری خەمڵێنە.",
    meal_photo_take: "وێنە بگرە یان هەڵبژێرە", meal_photo_retake: "وێنەیەکی تر هەڵبژێرە",
    meal_photo_analyzing: "سەیری وێنەکەت دەکرێت…",
    meal_result_edit: "ئەگەر پێویستە ژمارەکان بگۆڕە، پاشان پاشەکەوتی بکە.",
    meal_save: "پاشەکەوتکردنی خواردن", cancel: "پاشگەزبوونەوە",
    meal_ai_fail: "نەمانتوانی ئەمە خەمڵێنین — ژمارەکان خۆت لە خوارەوە بنووسە.",
    ex_title: "تۆمارکردنی ڕاهێنان", ex_suggested: "پێشنیارکراو، بەپێی زیادەی ئەمڕۆ",
    ex_minutes: "خولەک", ex_burns: "نزیکەی دەسووتێنێت", ex_logOneClick: "تۆماری بکە",
    ex_manual: "یان خۆت تۆماری بکە", ex_type: "چالاکی", ex_duration: "ماوە (خولەک)", ex_add: "زیادکردن",
    ex_by_duration: "بەپێی ماوە", ex_by_steps: "بەپێی هەنگاو", ex_steps_label: "هەنگاو",
    ex_steps_est: "≈ {minutes} خولەک · نزیکەی {kcal} کالۆری دەسووتێنێت",
    ex_walking: "پیاسە", ex_running: "ڕاکردن", ex_cycling: "پاسکیل", ex_swimming: "مەلە",
    ex_where: "لەکوێیت؟", ex_tab_home: "لە ماڵەوە", ex_tab_gym: "یانەی وەرزشی",
    ex_treadmill: "ئامێری ڕاکردن", ex_stationaryBike: "پاسکیلی جێگیر", ex_rowing: "ئامێری سەوڵلێدان",
    ex_weights: "ڕاهێنانی کێش", ex_jumpRope: "بازدانی گوریس", ex_hiit: "ڕاهێنانی توندی ناو بڕ (HIIT)", ex_dancing: "سەما",
    summary_title: "کورتەی ئەمڕۆ", summary_under: "بە تەواوی لەسەر پلانیت.", summary_close_call: "زۆر نزیکی ئامانجەکەیت.",
    summary_over: "کەمێک لە ئامانج تێپەڕیت — سبەی دەستپێکێکی نوێیە.",
    summary_net: "کالۆری ڕەها", summary_meals: "خواردنی تۆمارکراو", summary_exercise: "ڕاهێنانی تۆمارکراو", summary_done: "تەواو",
    summary_reopen: "دووبارە کردنەوە بۆ زیادکردنی زیاتر",
    reports_title: "پێشکەوتنت", reports_7d: "دوایین ٧ ڕۆژ", reports_month: "30 ڕۆژی ڕابردوو",
    reports_avg: "تێکڕای خواردن", reports_adherence: "تێکڕای پابەندی", reports_days: "ڕۆژە تۆمارکراوەکان",
    reports_empty: "چەند ڕۆژێک داخە بۆ ئەوەی ئاڕاستەکان لێرە ببینیت.",
    reports_target_line: "ئامانج", reports_net_bar: "کالۆری ڕەها",
    settings_title: "ڕێکخستن", settings_language: "زمان", settings_profile: "پرۆفایلت",
    settings_editProfile: "دەستکاریکردنی پرۆفایل و ئامانجەکان", settings_about: "دەربارەی یۆر بایت",
    settings_about_body: "یۆر بایت ڕاهێنەری تایبەتی خۆراک و ڕاهێنانی تۆیە. ژەمەکانت بە نووسین، سکانی ڕاستەوخۆ یان وێنە تۆمار بکە، ئامانجی ڕۆژانەی کالۆری و پرۆتین وەربگرە کە بۆ جەستە و ئامانجەکەت دروستکراون، و پلانێکی ڕاهێنان پەیڕەو بکە کە بۆ خۆت داڕێژراوە — تا هەر پارووێک و هەر ڕاهێنانێک نزیکترت بکاتەوە لە ئامانجەکەت. یۆر بایت ڕێنمایی دەدات، نەک ڕاوێژی پزیشکی.",
    settings_credit: "دروستکراوە لەلایەن د. ژیر نەوزادەوە",
    settings_logout: "چوونە دەرەوە",
    unit_kcal: "کالۆری",
    close: "داخستن",
    cache_frequent: "خواردنە دووبارەبووەکانت", cache_suggestions: "پێشتر ئەمەت تۆمار کردووە",
    cache_tap: "دەست لێبدە بۆ بەکارهێنانی خێرا", cache_matched: "لەگەڵ خواردنێکی پاشەکەوتکراو هاوتا بوو",
    cache_kurdish: "خواردنی کوردی", cache_kurdish_matched: "لە سەرچاوەی خواردنی کوردییەوە",
    cache_library: "خواردنەکان", cache_library_matched: "لە کتێبخانەی خواردنەکانەوە",
    weekdaysShort: ["٢شەمە", "٣شەمە", "٤شەمە", "٥شەمە", "هەینی", "شەمە", "١شەمە"],
    months: ["ژانویە", "فێبروایە", "مارس", "ئەپریل", "مایس", "حوزەیران", "تەمووز", "ئاب", "ئەیلوول", "تشرینی یەکەم", "تشرینی دووەم", "کانونی یەکەم"],
    fab_meal: "تۆمارکردنی خواردن", fab_scan: "سکانی ڕاستەوخۆ", fab_exercise: "تۆمارکردنی ڕاهێنان", quick_upload: "بارکردنی وێنە",
    quick_name_ph: "بۆ نموونە: 300 گرام مریشک، قاپێک برنج",
    quick_need_amount: "بڕەکەشی بنووسە — بۆ نموونە: 300 گرام مریشک، مریشکێکی تەواو، قاپێک برنج، کاسەیەک شۆربای قارچک.",
    quick_protein_ph: "پرۆتین",
    quick_protein_unit: "گ",
    quick_fail: "نەمانتوانی بیخەمڵێنین — کالۆرییەکە خۆت بنووسە.",
    plan_free: "بەخۆڕایی",
    plan_pro: "Pro",
    plan_proplus: "⁦Pro+⁩",
    up_title: "بەرزکردنەوەی YourBite",
    up_reason_scan: "هەردوو سکانی ڕاستەوخۆی بەخۆڕایی ئەمڕۆت بەکارهێنا.",
    up_reason_upload: "هەردوو بارکردنی وێنەی بەخۆڕایی ئەمڕۆت بەکارهێنا.",
    up_reason_trial: "ماوەی 14 ڕۆژی بەخۆڕایی پلانی ڕاهێنان کۆتایی هات.",
    up_wait: "یان چاوەڕێ بکە — سکانە بەخۆڕاییەکانت دوای {t} دەگەڕێنەوە.",
    up_hm: "{h} کاتژمێر و {m} خولەک",
    up_month: "دینار / مانگ",
    up_pro_f1: "سکانی ڕاستەوخۆی بێسنوور",
    up_pro_f2: "بارکردنی وێنەی بێسنوور",
    up_pro_f3: "ژماردنی زیرەکی کالۆری، پرۆتین، کاربۆهیدرات و چەوری",
    up_plus_f1: "هەموو شتەکانی Pro",
    up_plus_f2: "پلانی ڕاهێنان + ڕێنمایی پرۆتین",
    up_plus_f3: "ڕاهێنەری تایبەتی زیرەک (ڕۆژانە 5 پرسیار)",
    up_current: "پلانەکەت",
    up_pay_fib: "پارەدانی {amount} دینار بە FIB",
    up_open_fib: "کردنەوەی ئەپی FIB",
    up_waiting: "چاوەڕێی پارەدانەکەتین… لە ئەپی FIB پارە بدە، پاشان بگەڕێوە ئێرە.",
    up_code: "کۆدی پارەدان",
    up_other_phone: "لە مۆبایلێکی ترەوە پارە دەدەیت؟ ئەم QR ـە لە ئەپی FIB سکان بکە.",
    up_success: "پارەکە گەیشت! {plan} چالاکە تا {date}.",
    up_done: "تەواو",
    up_declined: "پارەدانەکە ڕەتکرایەوە یان کاتی بەسەرچوو. تکایە دووبارە هەوڵ بدەوە.",
    up_manual_title: "{amount} دینار بە FIB بنێرە",
    up_manual_body: "ئەپی FIB بکەرەوە، گواستنەوە دابگرە و بنێرە بۆ ئەم کۆدە (یان QR ـەکە سکان بکە):",
    up_copy: "کۆپی",
    up_copied: "کۆپی کرا",
    up_manual_after: "دوای پارەدان، وێنەی پارەدانەکەمان بۆ بنێرە. بەزوویی پلانەکەت چالاک دەکەین.",
    up_whatsapp: "ناردنی وێنە لە واتسئاپ",
    up_err: "هەڵەیەک ڕوویدا. تکایە دووبارە هەوڵ بدەوە.",
    quota_left: "بەخۆڕایی ئەمڕۆ ماوە: {s} سکان · {u} بارکردن",
    quota_go_pro: "Pro وەربگرە",
    plan_title: "پلانەکەم",
    plan_active_until: "چالاکە تا {date}",
    plan_free_desc: "ڕۆژانە 2 سکانی ڕاستەوخۆ + 2 بارکردنی وێنە. پلانی ڕاهێنان بۆ 14 ڕۆژ بەخۆڕاییە.",
    plan_upgrade: "بەرزکردنەوە",
    plan_extend: "درێژکردنەوە یان گۆڕینی پلان",
    trial_left: "تاقیکردنەوەی بەخۆڕایی ڕاهێنان: {n} ڕۆژ ماوە",
    trial_locked_title: "تاقیکردنەوەی بەخۆڕایی ڕاهێنانەکەت کۆتایی هات",
    trial_locked_body: "بۆ بەردەوامبوون لە پلانی ڕاهێنان، ڕێنمایی پرۆتین و ڕاهێنەری زیرەک، ⁦Pro+⁩ وەربگرە. پلانەکەت پاشەکەوت کراوە و وەک خۆی دەگەڕێتەوە.",
    trial_get_plus: "⁦Pro+⁩ وەربگرە",
    trial_setup_note: "پلانی ڕاهێنان بۆ 14 ڕۆژ بەخۆڕاییە، پاشان بەشێکە لە ⁦Pro+⁩.",
    admin_title: "بەڕێوەبەر — چالاککردنی پلان",
    admin_email: "ئیمەیڵی بەکارهێنەر",
    admin_days: "ڕۆژ",
    admin_activate: "چالاککردن",
    admin_ok: "تەواو — {email} ئێستا {plan} ـە{until}",
    admin_not_found: "هیچ هەژمارێک بەم ئیمەیڵە نییە.",
    admin_subs_title: "بەشداربووانی Pro و Pro+",
    admin_subs_refresh: "نوێکردنەوە",
    admin_subs_empty: "ئێستا کەس پلانی پارەدراوی چالاکی نییە.",
    admin_subs_left: "{n} ڕۆژ ماوە",
    admin_subs_remove: "لابردن",
    admin_subs_confirm: "دووبارە دابگرە بۆ دڵنیابوون",
    log_title: "تۆماری ئەمڕۆ", log_all: "هەموو", log_meals: "خواردنەکان", log_exercise_tab: "ڕاهێنانەکان",
    log_empty: "هێشتا هیچ شتێک تۆمار نەکراوە.", log_view_future: "ناتوانیت ڕۆژێک تۆمار بکەیت کە هێشتا نەهاتووە.",
    log_delete: "لابردن",
    scan_title: "سکانی ڕاستەوخۆ", scan_point: "کامێرا ڕوو لە پلێتەکەت بگرە و وێنە بگرە",
    scan_capture: "وێنەگرتن", scan_analyzing: "ناسینەوەی ئەوەی لەسەر پلێتەکەتە…",
    scan_take: "وێنە بگرە", scan_retake: "دووبارە وێنەگرتن",
    scan_add: "زیادکردن بۆ تۆمار", scan_total: "کۆی هەڵبژێردراوەکان", scan_tapHint: "دەست لەسەر بکە بۆ لابردنی",
    scan_noSelection: "لانیکەم یەک بەرهەم هەڵبژێرە.", scan_fail: "نەمانتوانی وێنەکە بخوێنینەوە — دووبارە هەوڵ بدە.",
    scan_which_meal: "بیانتۆمارکە وەک",
    nav_training: "ڕاهێنان",
    train_setup_title: "بەرنامەکەت دروست بکە", train_setup_sub: "ئامانجەکەت پێمان بڵێ، ئێمە پلانێکی ٤ هەفتەیی بۆت ڕێک دەخەین.",
    train_experience: "ئاستی شارەزایی", train_exp_beginner: "سەرەتایی", train_exp_intermediate: "مامناوەند", train_exp_advanced: "پێشکەوتوو",
    train_equipment: "لەکوێ ڕاهێنان دەکەیت؟", train_days: "کام ڕۆژەکان؟", train_days_hint: "ڕۆژە جێگیرەکانی ڕاهێنانت هەڵبژێرە",
    train_generate: "پلانەکەم دروست بکە", train_generating: "بەرنامەکەت دروست دەکرێت…",
    train_err_days: "سەرەتا لانیکەم یەک ڕۆژی ڕاهێنان هەڵبژێرە.", train_err_generic: "نەمانتوانی پلانێک دروست بکەین — دووبارە هەوڵ بدە.",
    train_week: "هەفتە", train_your_split: "دابەشکردنی ڕاهێنانت", train_progression: "سەرنجی ئەم هەفتەیە",
    prot_title: "پرۆتینی ڕۆژانە", prot_total: "کۆی گشتی", prot_per_kg: "{gkg} گرام بۆ هەر کیلۆیەک لە کێشی لەش لە ڕۆژێکدا",
    sugg_mine: "ژەمی خۆت",
    chat_left: "{n} لە {max} پرسیار ماوە بۆ ئەمڕۆ",
    chat_limit_reached: "هەر {max} پرسیارەکەی ئەمڕۆت بەکارهێنا. ڕاهێنەرەکەت دوای {t} دەگەڕێتەوە.",
    weight_title: "کێش",
    weight_ph: "کێشی ئەمڕۆ (کگ)",
    weight_save: "پاشەکەوت",
    weight_saved: "پاشەکەوت کرا — ئامانجی کالۆری و پرۆتینەکەت نوێ کرایەوە.",
    weight_err: "کێشێک لە نێوان 25 بۆ 300 کگ بنووسە.",
    weight_since: "لە {date} ـەوە",
    weight_per_week: "کگ لە هەفتەیەکدا",
    weight_hint: "هەفتەی جارێک، بەیانی پێش نانخواردن خۆت بکێشە. ئامانجەکانت خۆکار نوێ دەبنەوە.",
    weight_fast_loss: "لە هەفتەیەکدا زیاتر لە 1%ی کێشت کەم دەکەیت — کەمێک زیاتر بخۆ بۆ پاراستنی ماسولکەکانت.",
    weight_wrong_lose: "کێشت زیاد دەکات لە کاتێکدا ئامانجت کەمکردنەوەیە — بڕی خواردنەکانت بپشکنە و هەموو ژەمێک تۆمار بکە.",
    weight_wrong_gain: "کێشت کەم دەبێتەوە لە کاتێکدا ئامانجت زیادکردنە — ڕۆژانە کەمێک زیاتر بخۆ.",
    weight_fast_gain: "لە هەفتەیەکدا خێراتر لە 0.5 کگ زیاد دەکەیت — کەمێک هێواشتر بڕۆ بۆ ئەوەی چەوری کەمتر زیاد بکەیت.",
    settings_privacy: "سیاسەتی تایبەتمەندی",
    settings_terms: "مەرجەکانی بەکارهێنان",
    today_over_word: "زیادە",
    save_failed: "پاشەکەوت نەکرا — ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەوە.",
    log_delete_q: "بسڕدرێتەوە؟",
    ex_err_minutes: "لە نێوان 1 بۆ 600 خولەک بنووسە.",
    summary_too_low: "زۆر کەمتر لە ئامانجەکەت خواردووە. ڕۆژی زۆر کەم کالۆری ماسولکە و وزەت لێ دەستێنێت — هەوڵ بدە نزیکتر لە ئامانجەکەت بخۆیت.",
    reports_avg_protein: "تێکڕای پرۆتین",
    settings_delete: "سڕینەوەی هەژمارەکەم",
    settings_delete_title: "هەژمارەکەت بسڕیتەوە؟",
    settings_delete_body: "ئەمە هەژمارەکەت و هەموو ژەم، ڕاهێنان، پلان و گفتوگۆکانت بە یەکجاری دەسڕێتەوە. ناگەڕێتەوە.",
    settings_delete_confirm: "بەڵێ، هەمووی بسڕەوە",
    onb_waist: "دەوری کەمەر (ئارەزوومەندانە)",
    onb_waist_hint: "بە دەوری ناوکدا بیپێوە. یارمەتیمان دەدات چەوری سک باشتر لە کێش بە تەنها بزانین.",
    onb_activity_hint: "ڕۆژی ئاسایی خۆت، بەبێ ڕاهێنان — ئەو ڕاهێنانانەی تۆماری دەکەیت لەسەری زیاد دەکرێن.",
    goal_lose_sub: "کەمکردنەوەی کالۆری — نزیکەی 0.5 کگ کەمتر لە هەفتەیەکدا",
    goal_maintain_sub: "کێشی ئێستات بپارێزە",
    goal_gain_sub: "زیادەی زیاتر — خێراتر کێش زیاد دەکەیت، بەڵام چەوریش زیاتر",
    goal_warn_under: "BMI ـەکەت {bmi} ـە (کێشت کەمە). دابەزاندنی کێش بۆت تەندروست نییە — پاراستنی کێش یان زیادکردنی کێش (ماسولکە) هەڵبژێرە.",
    goal_warn_gain_high: "BMI ـەکەت {bmi} ـە. زیادکردنی کێشی ئاسایی زۆرتر چەوری زیاد دەکات — زیادکردنی کێش (ماسولکە) یان زیادکردنی ماسولکە و کەمکردنی چەوری باشترە بۆت.",
    goal_warn_teen: "کەمتر لە 18 ساڵ: کەمکردنەوەی کالۆری بچووک دەهێڵینەوە تا جەستەت بەردەوام گەشە بکات.",
    onb_preview: "ئامانجی ڕۆژانەت: {kcal} کالۆری · {p} گرام پرۆتین",
    onb_preview_sub: "کالۆری پاراستنی کێش ~{tdee} · BMI {bmi}",
    train_injury: "هیچ برین یان ئازارێکت هەیە؟ (ئارەزوومەندانە)",
    train_injury_hint: "ئەو ڕاهێنانانە لادەدەین کە فشار دەخەنە سەر ئەم شوێنانە.",
    injury_none: "هیچ برینێک نییە",
    injury_knees: "ئەژنۆ",
    injury_lowerBack: "خوارەوەی پشت",
    injury_shoulders: "شان",
    injury_wrists: "مەچەک / ئانیشک",
    injury_neck: "مل",
    train_session: "هەر ڕاهێنانێک چەند دەخایەنێت؟",
    unit_sec: "چرکە",
    train_rest_between: "پشوو",
    train_warmup: "خۆگەرمکردن",
    train_goal_changed: "ئامانجەکەت گۆڕاوە لەو کاتەوەی ئەم پلانە دروستکرا. پلانێکی نوێ دروست بکە تا لەگەڵ ئامانجە نوێیەکەت بگونجێت.",
    muscle_chest: "سنگ",
    muscle_back: "پشت",
    muscle_shoulders: "شان",
    muscle_biceps: "بایسێپس",
    muscle_triceps: "ترایسێپس",
    muscle_legs: "قاچ",
    muscle_glutes: "سمت",
    muscle_calves: "پشتی قاچ",
    muscle_core: "سک",
    muscle_cardio: "کاردیۆ",
    prot_food_title: "لە خواردنەوە",
    prot_supp_explain: "ڕۆژانە پێویستت بە {total} گرام پرۆتینە. {supp} ـەکەت {s} گرامت پێدەدات ({servings} × {per} گرام)، بۆیە تەنها {food} گرام لە خواردن پێویستە — بەسەر ژەمەکانی خوارەوەدا دابەشکراوە.",
    prot_supp_covers: "ڕۆژانە پێویستت بە {total} گرام پرۆتینە. {supp} ـەکەت {s} گرامت پێدەدات کە هەمووی پڕدەکاتەوە — ژەمی ئاسایی بخۆ بۆ کالۆرییەکانت.",
    prot_why_lose: "پرۆتینی زیاتر ماسولکەکانت دەپارێزێت لە کاتی کەمکردنەوەی چەوری.",
    prot_why_maintain: "بەسە بۆ پاراستنی ماسولکەکانت و چاکبوونەوە لە ڕاهێنان.",
    prot_why_gain: "ئەوەی ماسولکەکانت پێویستیانە بۆ گەشەکردن لەگەڵ کالۆریی زیادە پێیان دەدات.",
    prot_why_leanGain: "پرۆتینی زیادە بۆ ئەوەی کالۆریی زیادەکەت بچێتە ماسولکە نەک چەوری.",
    prot_why_recomp: "پرۆتینی زۆر بەرز ڕێگەت پێدەدات ماسولکە دروست بکەیت و چەوری کەم بکەیتەوە.",
    train_sets: "سێت", train_reps: "دووبارەبوونەوە", 
    train_rest_today: "ئەمڕۆ پشوو — ئەم ڕاهێنانە بگوازەرەوە بۆ سبەی", train_rest_undo: "گەڕاندنەوە",
    train_rest_note: "ڕۆژی پشوو. خشتەکەت یەک ڕۆژ دوا دەکەوێت، بۆیە ڕاهێنانی ئەمڕۆ دەبێتە سبەی.",
    train_today_workout: "ڕاهێنانی ئەمڕۆ", train_mark_complete: "تەواو بکە", train_workout_completed: "ئەمڕۆ تەواو کرا",
    train_workout_duration_label: "ڕاهێنانەکەت چەند خولەک خایاند؟", 
    train_regenerate: "پلانێکی نوێ دروست بکە", train_regenerate_confirm: "ئەمە جێگۆڕکێی پلانی ئێستات دەکات — بەردەوام بیت؟",
    train_plan_done: "پلانی ٤ هەفتەکەت تەواو کرد — کارێکی باش. ئامادەیت بۆ ئەوی داهاتوو؟",
    train_started: "دەستی پێکرد", train_safety_note: "ئەمە تەنها ڕێنمایی گشتییە و جێگرەوەی ڕاهێنەر یان پزیشک نییە — ئەگەر هەستت بە ئازار کرد ڕاوەستە.",
    train_bmi_note: "بەپێی باڵا و کێشت (نمرەی BMI {bmi})، زۆرێک لە ڕاهێنەران پێشنیار دەکەن سەرەتا سەرنج بدەیتە کەمکردنەوەی چەوری — بەڵام BMI ناتوانێت ماسولکە لە چەوری جیا بکاتەوە، بۆیە دەکرێت بۆ کەسێکی ماسولکەدار هەڵە بێت. پێوانەی ناوقەدت بنووسە بۆ پشکنینێکی وردتر:",
    train_waist_placeholder: "ناوقەد (سانتیمەتر)", train_waist_save: "پشکنین",
    train_whtr_ok: "ڕێژەی ناوقەد بۆ باڵات بۆ لەشت تەندروست دیارە — بنیادنانی ماسولکە ئامانجێکی گونجاوە.",
    train_whtr_note: "بەپێی ڕێژەی ناوقەد بۆ باڵا ({ratio})، زۆرێک لە ڕاهێنەران پێشنیار دەکەن سەرەتا سەرنج بدەیتە کەمکردنەوەی چەوری پێش قۆناغی بنیادنانی ماسولکە — هێشتا دەتوانیت هەریەکەیان هەڵبژێریت.",
    train_focus: "ناوچەی سەرنج (ئارەزوومەندانە)", train_focus_hint: "هەرچەندەت پێویستە هەڵیانبژێرە — ڕاهێنانی ئەو بەشانە لە بەرنامەکەتدا زیاتر توند دەکەین.",
    train_focus_whole: "هەموو لەش", train_focus_shoulders: "شان", train_focus_arms: "بازوو",
    train_focus_chest: "سنگ", train_focus_back: "پشت", train_focus_core: "ناوچەی سک", train_focus_legs: "قاچ و سمت",
    train_focus_badge: "سەرنجی زیاتر",
    train_watch_how: "سەیری چۆنیەتی ئەنجامدانی بکە",
    train_swap_action: "گۆڕینی ئەم ڕاهێنانە", train_swap_title: "گۆڕینی ڕاهێنان",
    train_swap_sub: "بژاردەکان بۆ", train_swap_loading: "بژاردە دەدۆزرێتەوە…",
    train_swap_fail: "نەمانتوانی بژاردەکان باربکەین — دووبارە هەوڵ بدە.",
    train_supplement: "ئایا پرۆتینی زیادە بەکاردەهێنیت؟", train_supplement_none: "نەخێر",
    train_supplement_whey: "پرۆتینی وەی (Whey)", train_supplement_gainer: "زیادکەری کێش (Gainer)",
    train_supplement_servings: "ژمارەی ژەم/سکۆپ لە ڕۆژێکدا",
    train_supplement_note: "پێشوەختە پڕکراوەتەوە بە بەهای ئاسایی — پرۆتین و کالۆری بۆ هەر ژەمێک بگۆڕە تاکو لەگەڵ لەیبڵی ڕاستەقینەی بەرهەمەکەت بگونجێت.",
    train_supplement_protein_label: "پرۆتین/ژەم (گ)", train_supplement_calories_label: "کالۆری/ژەم",
    train_chat_title: "پرسیار لە ڕاهێنەرەکەت بکە",
    train_chat_disclaimer: "ڕێنمایی گشتی وەرزشییە، جێگرەوەی پزیشک یان چارەسەرکاری سروشتی نییە.",
    train_chat_intro: "هەر شتێک دەربارەی پلانەکەت، شێوازی ڕاهێنان، یان خۆراک بپرسە.",
    train_chat_typing: "دەنووسێت…", train_chat_placeholder: "پرسیارەکەت بنووسە…",
    train_chat_error: "نەمانتوانی وەڵامێک بەدەستبهێنین — دووبارە هەوڵ بدە.",
    train_translating: "پلانەکەت نوێ دەکرێتەوە بۆ گونجان لەگەڵ زمانەکەت…",
  },
};

const I18nContext = createContext(null);
function useT() { return useContext(I18nContext); }

/* ============================== HELPERS ============================== */
function todayISO(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
function isFutureISO(iso) { return iso > todayISO(); }
function getWeekDates(weekOffset) {
  const now = new Date();
  const dow = (now.getDay() + 6) % 7; // 0 = Monday
  const monday = new Date(now); monday.setDate(now.getDate() - dow + weekOffset * 7);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    days.push(d);
  }
  return days;
}

function calcBMR({ gender, age, weight, height }) {
  const base = 10 * weight + 6.25 * height - 5 * age;
  return gender === "male" ? base + 5 : base - 161;
}
// Daily life WITHOUT workouts. Workouts are logged in the app and their calories are
// added back on the Today screen, so counting them here too would count them twice.
const ACTIVITY_MULT = { sedentary: 1.2, light: 1.35, moderate: 1.45, active: 1.6, very: 1.75 };
// Deficit / surplus as a share of maintenance (with sensible limits), so a small
// person isn't crash-dieted and a big person isn't under-fed.
function goalAdjust(goal, tdee, age) {
  const pct = (p, lo, hi) => Math.round(clamp(tdee * p, lo, hi));
  if (goal === "lose") return -(age && age < 18 ? Math.min(pct(0.2, 300, 750), 300) : pct(0.2, 300, 750));
  if (goal === "gain") return pct(0.15, 300, 500);
  if (goal === "leanGain") return pct(0.08, 150, 300);
  if (goal === "recomp") return -pct(0.1, 150, 300);
  return 0;
}
// Carbs/fat share of the calories left after protein.
const MACRO_SPLIT = {
  lose: { carbs: 0.35, fat: 0.30 },
  maintain: { carbs: 0.40, fat: 0.30 },
  gain: { carbs: 0.45, fat: 0.25 },
  leanGain: { carbs: 0.40, fat: 0.25 },
  recomp: { carbs: 0.35, fat: 0.25 },
};
// Protein in g per kg of body weight per day, within the evidence-based
// 1.6–2.2 g/kg range: higher in a deficit to protect muscle, highest for
// recomposition (building muscle while losing fat).
const PROTEIN_G_PER_KG = { lose: 2.0, maintain: 1.6, gain: 1.8, leanGain: 2.0, recomp: 2.2 };
const SUPPLEMENT_PER_SERVING = {
  whey: { protein: 24, calories: 120 },
  gainer: { protein: 50, calories: 660 },
};
// At BMI 30+ total weight overstates protein needs (fat mass needs little
// protein), so the weight at BMI 27 is used as the reference instead.
function proteinReferenceWeight(weightKg, heightCm) {
  const bmi = calcBMI(weightKg, heightCm);
  if (!bmi || bmi < 30) return weightKg;
  const m = heightCm / 100;
  return 27 * m * m;
}
function computeTargets(profile) {
  const bmr = calcBMR(profile);
  const tdee = bmr * ACTIVITY_MULT[profile.activity];
  let target = tdee + goalAdjust(profile.goal, tdee, profile.age);
  const floor = profile.gender === "male" ? 1500 : 1200;
  target = Math.max(Math.round(target), floor);
  const split = MACRO_SPLIT[profile.goal];
  const proteinTarget = Math.round((PROTEIN_G_PER_KG[profile.goal] || 1.6) * proteinReferenceWeight(profile.weight, profile.height));
  const remaining = Math.max(target - proteinTarget * 4, 0);
  const carbShare = split.carbs / (split.carbs + split.fat);
  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calorieTarget: target,
    proteinTarget,
    carbsTarget: Math.round((remaining * carbShare) / 4),
    fatTarget: Math.round((remaining * (1 - carbShare)) / 9),
  };
}
// Daily protein split: the supplement covers part of it, the rest is spread
// over the three main meals (30/35/35) — even spread beats one big serving.
function proteinMealPlan(profile, plan) {
  const total = computeTargets(profile).proteinTarget;
  const servings = plan && plan.supplement && plan.supplement !== "none" ? Number(plan.supplementServings) || 0 : 0;
  const perServing = Number(plan && plan.supplementProteinPerServing) || 0;
  const supplement = Math.round(servings * perServing);
  const food = Math.max(total - supplement, 0);
  const breakfast = Math.round(food * 0.3);
  const lunch = Math.round(food * 0.35);
  return {
    gPerKg: PROTEIN_G_PER_KG[profile.goal] || 1.6,
    total, supplement, servings, perServing,
    breakfast, lunch, dinner: food - breakfast - lunch,
  };
}
function calcBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null;
  const m = heightCm / 100;
  return weightKg / (m * m);
}
function calcWHtR(waistCm, heightCm) {
  if (!waistCm || !heightCm) return null;
  return waistCm / heightCm;
}
const MET = {
  walking: 3.5, running: 8.3, cycling: 6.0, swimming: 6.5,
  treadmill: 7.0, stationaryBike: 7.0, rowingMachine: 7.0, weightTraining: 5.0,
  jumpRope: 10.0, hiit: 8.0, dancing: 5.5,
};
const GYM_TYPES = ["treadmill", "stationaryBike", "rowingMachine", "weightTraining", "swimming"];
const HOME_TYPES = ["walking", "running", "cycling", "jumpRope", "hiit", "dancing"];
// Net calories: the resting part (1 MET) is already inside the daily target, so it's subtracted.
function burnRatePerMin(type, weightKg) {
  return ((Math.max((MET[type] || 5) - 1, 0)) * 3.5 * (weightKg || 75)) / 200;
}

/* ============================== STORAGE ============================== */
// Backed by the real Supabase schema (profiles, daily_status, meal_logs,
// exercise_logs, food_cache, training_plans, trainer_chat_messages), each
// scoped to the signed-in user via row-level security.
// Reads the signed-in user from the local session (no network round-trip per save).
async function getUserId() {
  const { data } = await supabase.auth.getSession();
  return data?.session?.user?.id || null;
}
// The database returns at most 1000 rows per request — fetch every page so
// long-time users never silently lose older (or newer) days.
async function selectAll(table, uid) {
  const PAGE = 1000;
  const rows = [];
  for (let from = 0; from < 200000; from += PAGE) {
    const { data, error } = await supabase.from(table).select("*").eq("user_id", uid)
      .order("date", { ascending: true }).range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}
// Photos from new phones can be 4-8 MB; the AI accepts at most 5 MB. Shrinking to
// ~1600 px keeps the same accuracy, uploads much faster and never hits the limit.
function shrinkImage(dataUrl, maxDim = 1600, quality = 0.85) {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        if (scale === 1 && String(dataUrl).length < 3500000) { resolve(dataUrl); return; }
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    } catch (e) { resolve(dataUrl); }
  });
}
// Tells the app to show a short message at the bottom of the screen.
function notify(key) { window.dispatchEvent(new CustomEvent("yb-toast", { detail: { key } })); }

/* ---- profile (profiles table; row also carries `lang`) ---- */
function profileRowToClient(row) {
  if (!row || row.gender == null) return null; // no row yet, or lang-only row from before onboarding
  return {
    gender: row.gender, age: row.age, weight: row.weight, height: row.height, waist: row.waist,
    activity: row.activity, goal: row.goal, bmr: row.bmr, tdee: row.tdee,
    calorieTarget: row.calorie_target, proteinTarget: row.protein_target,
    carbsTarget: row.carbs_target, fatTarget: row.fat_target,
  };
}
function profileClientToRow(p) {
  return {
    gender: p.gender, age: p.age, weight: p.weight, height: p.height, waist: p.waist ?? null,
    activity: p.activity, goal: p.goal, bmr: p.bmr, tdee: p.tdee,
    calorie_target: p.calorieTarget, protein_target: p.proteinTarget,
    carbs_target: p.carbsTarget, fat_target: p.fatTarget,
  };
}
async function loadProfile() {
  const uid = await getUserId();
  if (!uid) return null;
  try {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
    if (error) return null;
    return profileRowToClient(data);
  } catch (e) { return null; }
}
async function saveProfile(p) {
  const uid = await getUserId();
  if (!uid) return;
  try {
    const { error } = await supabase.from("profiles").upsert({ id: uid, ...profileClientToRow(p) }, { onConflict: "id" });
    if (error) notify("save_failed");
  } catch (e) { notify("save_failed"); }
}
async function loadLang() {
  const uid = await getUserId();
  if (!uid) return null;
  try {
    const { data, error } = await supabase.from("profiles").select("lang").eq("id", uid).maybeSingle();
    if (error || !data) return null;
    return data.lang || null;
  } catch (e) { return null; }
}
async function saveLang(lang) {
  const uid = await getUserId();
  if (!uid) return;
  try { await supabase.from("profiles").upsert({ id: uid, lang }, { onConflict: "id" }); } catch (e) {}
}

/* ---- daily logs (daily_status + meal_logs + exercise_logs) ---- */
function tsToAt(ts) { return ts ? new Date(ts).getTime() : Date.now(); }
function emptyDay() { return { meals: [], exercises: [], closed: false }; }

async function loadLogs() {
  const uid = await getUserId();
  if (!uid) return {};
  try {
    const [meals, exs, statuses] = await Promise.all([
      selectAll("meal_logs", uid), selectAll("exercise_logs", uid), selectAll("daily_status", uid),
    ]);
    const mealsRes = { data: meals }, exRes = { data: exs }, statusRes = { data: statuses };
    const logs = {};
    const dayFor = (date) => (logs[date] || (logs[date] = emptyDay()));
    (mealsRes.data || []).forEach((m) => {
      dayFor(m.date).meals.push({
        id: m.id, type: m.type, name: m.name, calories: m.calories,
        protein: m.protein || 0, carbs: m.carbs || 0, fat: m.fat || 0, at: tsToAt(m.logged_at),
      });
    });
    (exRes.data || []).forEach((e) => {
      dayFor(e.date).exercises.push({
        id: e.id, type: e.type, minutes: e.minutes, caloriesBurned: e.calories_burned, at: tsToAt(e.logged_at),
      });
    });
    (statusRes.data || []).forEach((s) => { dayFor(s.date).closed = !!s.closed; });
    return logs;
  } catch (e) { return {}; }
}
async function insertMealRow(dateISO, meal) {
  const uid = await getUserId();
  if (!uid) return null;
  try {
    const { data, error } = await supabase.from("meal_logs").insert({
      user_id: uid, date: dateISO, type: meal.type, name: meal.name,
      calories: meal.calories, protein: meal.protein, carbs: meal.carbs, fat: meal.fat,
      logged_at: new Date(meal.at || Date.now()).toISOString(),
    }).select("id").single();
    if (error) return null;
    return data.id;
  } catch (e) { return null; }
}
async function deleteMealRow(mealId) {
  try { const { error } = await supabase.from("meal_logs").delete().eq("id", mealId); if (error) notify("save_failed"); }
  catch (e) { notify("save_failed"); }
}
async function insertExerciseRow(dateISO, ex) {
  const uid = await getUserId();
  if (!uid) return null;
  try {
    const { data, error } = await supabase.from("exercise_logs").insert({
      user_id: uid, date: dateISO, type: ex.type, minutes: ex.minutes,
      calories_burned: ex.caloriesBurned, logged_at: new Date(ex.at || Date.now()).toISOString(),
    }).select("id").single();
    if (error) return null;
    return data.id;
  } catch (e) { return null; }
}
async function deleteExerciseRow(exId) {
  try { const { error } = await supabase.from("exercise_logs").delete().eq("id", exId); if (error) notify("save_failed"); }
  catch (e) { notify("save_failed"); }
}
async function setDayClosed(dateISO, closed) {
  const uid = await getUserId();
  if (!uid) return;
  try {
    await supabase.from("daily_status").upsert({ user_id: uid, date: dateISO, closed }, { onConflict: "user_id,date" });
  } catch (e) {}
}
function normalizeFoodName(s) {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
}
// Folds Arabic/Kurdish letter variants that look identical but are different Unicode,
// and strips diacritics, so search matches reliably across spelling variants.
function foldForSearch(s) {
  let x = (s || "").toLowerCase();
  x = x.replace(/[\u064B-\u0652\u0670]/g, ""); // Arabic diacritics
  x = x.replace(/[يﻱﻲ]/g, "ی");                // Arabic yeh -> Kurdish/Farsi yeh
  x = x.replace(/[كﻙﻚ]/g, "ک");                // Arabic kaf -> Kurdish keheh
  x = x.replace(/ة/g, "ه");                    // teh marbuta -> heh
  x = x.replace(/[أإآ]/g, "ا");                // alef variants
  x = x.replace(/ۆ/g, "و").replace(/ێ/g, "ی");  // Kurdish o/e -> base
  x = x.replace(/ڵ/g, "ل").replace(/ڕ/g, "ر");  // Kurdish l/r -> base
  x = x.replace(/[^\p{L}\p{N}]+/gu, " ");       // punctuation/parens/spaces -> single space
  return x.trim().replace(/\s+/g, " ");
}
function dishMatchesQuery(dishName, query) {
  const q = foldForSearch(query);
  if (q.length < 2) return false;
  const dWords = foldForSearch(dishName).split(" ");
  const qWords = q.split(" ");
  // every query word must prefix-match some word in the dish name (either direction),
  // so a whole/partial word matches but an unrelated substring does not
  return qWords.every((qw) => qw.length >= 2 && dWords.some((dw) => dw.startsWith(qw) || qw.startsWith(dw)));
}
/* ---- weight (weight_logs table) ---- */
async function loadWeights() {
  const uid = await getUserId();
  if (!uid) return [];
  try {
    const { data, error } = await supabase.from("weight_logs").select("date, weight").eq("user_id", uid)
      .order("date", { ascending: true }).limit(1000);
    if (error) return [];
    return (data || []).map((r) => ({ date: r.date, weight: Number(r.weight) }));
  } catch (e) { return []; }
}
async function saveWeightRow(dateISO, weight) {
  const uid = await getUserId();
  if (!uid) return false;
  try {
    const { error } = await supabase.from("weight_logs").upsert({ user_id: uid, date: dateISO, weight }, { onConflict: "user_id,date" });
    return !error;
  } catch (e) { return false; }
}
/* ---- food cache (food_cache table) ---- */
async function loadFoodCache() {
  const uid = await getUserId();
  if (!uid) return {};
  try {
    const { data, error } = await supabase.from("food_cache").select("*").eq("user_id", uid);
    if (error || !data) return {};
    const cache = {};
    data.forEach((r) => {
      cache[r.normalized_name] = {
        name: r.name, calories: r.calories, protein: r.protein || 0, carbs: r.carbs || 0, fat: r.fat || 0,
        count: r.use_count || 0, lastAt: tsToAt(r.last_used_at),
      };
    });
    return cache;
  } catch (e) { return {}; }
}
async function upsertFoodCacheEntry(meal) {
  const uid = await getUserId();
  const key = normalizeFoodName(meal.name);
  if (!uid || !key) return;
  try {
    const { data: existing } = await supabase
      .from("food_cache").select("use_count").eq("user_id", uid).eq("normalized_name", key).maybeSingle();
    await supabase.from("food_cache").upsert({
      user_id: uid, normalized_name: key, name: meal.name,
      calories: meal.calories, protein: meal.protein, carbs: meal.carbs, fat: meal.fat,
      use_count: (existing?.use_count || 0) + 1, last_used_at: new Date().toISOString(),
    }, { onConflict: "user_id,normalized_name" });
  } catch (e) {}
}

/* ---- training plan (training_plans table; one active row per user) ---- */
function planRowToClient(row) {
  if (!row) return null;
  return {
    _id: row.id,
    goal: row.goal, experience: row.experience, equipment: row.equipment,
    weekdays: row.weekdays || [], focusAreas: row.focus_areas || [], mealStyle: row.meal_style,
    contentLang: row.content_lang, splitName: row.split_name, summary: row.summary,
    days: row.days || [], progression: row.progression || [], mealIdeas: row.meal_ideas || [],
    startDate: row.start_date,
    mealCalorieTarget: row.meal_calorie_target, mealProteinTarget: row.meal_protein_target,
    dailyCalorieTarget: row.daily_calorie_target, dailyProteinTarget: row.daily_protein_target,
    supplement: row.supplement, supplementServings: row.supplement_servings,
    supplementProteinPerServing: row.supplement_protein_per_serving,
    supplementCaloriesPerServing: row.supplement_calories_per_serving,
    supplementProtein: Math.round((row.supplement_servings || 0) * (row.supplement_protein_per_serving || 0)),
    supplementCalories: Math.round((row.supplement_servings || 0) * (row.supplement_calories_per_serving || 0)),
    offDays: row.off_days || [],
    // Setup choices live in the (otherwise unused) meal_ideas column, so no DB change is needed.
    settings: ((row.meal_ideas || []).find((x) => x && x.kind === "settings")) || {},
  };
}
// Saved on its own (not via planClientToRow) so a missing off_days column
// can only break rest days, never the rest of the plan's saves.
async function saveOffDays(planId, offDays) {
  if (!planId) return;
  try { await supabase.from("training_plans").update({ off_days: offDays }).eq("id", planId); } catch (e) {}
}
function planClientToRow(p) {
  return {
    goal: p.goal, experience: p.experience, equipment: p.equipment,
    weekdays: p.weekdays || [], focus_areas: p.focusAreas || [], meal_style: p.mealStyle,
    content_lang: p.contentLang, split_name: p.splitName, summary: p.summary,
    days: p.days || [], progression: p.progression || [], meal_ideas: p.settings ? [{ kind: "settings", ...p.settings }] : (p.mealIdeas || []),
    start_date: p.startDate,
    meal_calorie_target: p.mealCalorieTarget, meal_protein_target: p.mealProteinTarget,
    daily_calorie_target: p.dailyCalorieTarget, daily_protein_target: p.dailyProteinTarget,
    supplement: p.supplement, supplement_servings: p.supplementServings,
    supplement_protein_per_serving: p.supplementProteinPerServing,
    supplement_calories_per_serving: p.supplementCaloriesPerServing,
  };
}
async function loadTrainingPlan() {
  const uid = await getUserId();
  if (!uid) return null;
  try {
    const { data, error } = await supabase
      .from("training_plans").select("*").eq("user_id", uid).eq("is_active", true)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) return null;
    return planRowToClient(data);
  } catch (e) { return null; }
}
// Updates the existing active plan row in place (exercise/meal swaps, translations);
// only starts a new row (deactivating the old one) the first time a plan is generated.
async function saveTrainingPlan(plan) {
  const uid = await getUserId();
  if (!uid) return null;
  try {
    if (plan._id) {
      const { error } = await supabase.from("training_plans").update(planClientToRow(plan)).eq("id", plan._id);
      if (!error) return plan._id;
    }
    await supabase.from("training_plans").update({ is_active: false }).eq("user_id", uid).eq("is_active", true);
    const { data, error } = await supabase.from("training_plans")
      .insert({ user_id: uid, is_active: true, ...planClientToRow(plan) }).select("id").single();
    if (error) return null;
    return data.id;
  } catch (e) { return null; }
}

/* ---- trainer chat (trainer_chat_messages table) ---- */
async function loadTrainerChat() {
  const uid = await getUserId();
  if (!uid) return [];
  try {
    const { data, error } = await supabase
      .from("trainer_chat_messages").select("*").eq("user_id", uid)
      .order("created_at", { ascending: false }).limit(30);
    if (error || !data) return [];
    return data.slice().reverse().map((r) => ({ id: r.id, role: r.role, content: r.content }));
  } catch (e) { return []; }
}
async function insertTrainerMessage(msg) {
  const uid = await getUserId();
  if (!uid) return;
  try { await supabase.from("trainer_chat_messages").insert({ user_id: uid, role: msg.role, content: msg.content }); } catch (e) {}
}

/* ============================== AI CALLS ============================== */
function extractJsonBlock(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return text;
  return text.slice(start, end + 1);
}

function repairTruncatedItemsJson(text) {
  const key = '"items"';
  const idx = text.indexOf(key);
  if (idx === -1) return null;
  const arrStart = text.indexOf("[", idx);
  if (arrStart === -1) return null;
  let depth = 0, lastGoodEnd = -1;
  for (let i = arrStart; i < text.length; i++) {
    const ch = text[i];
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) lastGoodEnd = i; }
  }
  if (lastGoodEnd === -1) return null;
  try {
    const items = JSON.parse(text.slice(arrStart, lastGoodEnd + 1) + "]");
    return { items };
  } catch (e) { return null; }
}

// Proxied through a Supabase Edge Function (supabase/functions/ai-proxy) so the
// Anthropic API key never reaches the browser. The function forwards the body
// as-is and returns Anthropic's response unchanged, so the parsing below is untouched.
async function callAiProxy(payload) {
  // The feature (text/scan/upload/training/chat) travels in the URL, not the body,
  // so the body stays exactly what Anthropic expects.
  const { feature = "text", ...body } = payload;
  const { data: { session } } = await supabase.auth.getSession();
  const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-proxy?feature=${encodeURIComponent(feature)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(body),
  });
  // 402 = a Free-plan limit was reached. Tell the app to open the upgrade
  // screen, and throw an error the caller can recognise and stay quiet about.
  if (resp.status === 402) {
    let info = {};
    try { info = (await resp.json()).error || {}; } catch (e) {}
    const chatLimit = info.type === "quota_exceeded" && info.feature === "chat";
    const reason = info.type === "trial_ended" ? "trial" : (info.feature || "scan");
    if (chatLimit) window.dispatchEvent(new Event("yb-plan-refresh"));
    else window.dispatchEvent(new CustomEvent("yb-upgrade", { detail: { reason } }));
    const err = new Error("plan limit reached");
    err.quota = true;
    err.chatLimit = chatLimit;
    throw err;
  }
  if (resp.ok && feature !== "text") window.dispatchEvent(new Event("yb-plan-refresh"));
  return resp;
}

/* ---- plans & payments (supabase/functions/billing) ---- */
// Your personal FIB code, used when FIB online payments aren't set up yet.
const FIB_MANUAL_CODE = "PPPJ-OAR8-15JM";
// WhatsApp number for payment screenshots, international format without "+" (e.g. "9647501234567").
const WHATSAPP_NUMBER = "9647701523886";
const PlanContext = createContext(null);
function usePlan() { return useContext(PlanContext); }

async function billingCall(action, payload = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/billing`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ action, ...payload }),
  });
  let data = null;
  try { data = await resp.json(); } catch (e) {}
  if (!resp.ok) {
    const err = new Error((data && (data.message || data.error)) || `HTTP ${resp.status}`);
    err.code = data && data.error;
    throw err;
  }
  return data;
}

function isPaidTier(tier) { return tier === "pro" || tier === "pro_plus"; }
function photosLeft(planInfo, kind) {
  if (!planInfo || isPaidTier(planInfo.tier)) return Infinity;
  const limit = (planInfo.limits && planInfo.limits[kind]) ?? 2;
  return Math.max(limit - ((planInfo.usage && planInfo.usage[kind]) || 0), 0);
}
function tierLabel(t, tier) { return tier === "pro_plus" ? t.plan_proplus : tier === "pro" ? t.plan_pro : t.plan_free; }
function fill(str, vars) { return Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), str); }
function fmtDate(iso, lang) {
  try { return new Date(iso).toLocaleDateString(lang === "ckb" ? "ckb-IQ" : lang === "ar" ? "ar-IQ" : "en-GB", { day: "numeric", month: "short", year: "numeric", numberingSystem: "latn" }); }
  catch (e) { return String(iso).slice(0, 10); }
}
function fmtIQD(n) { return Number(n || 0).toLocaleString("en-US"); }

// Kurdish Sorani (ckb) uses Claude Opus, the most capable current model —
// Kurdish is a lower-resource language where the strongest model helps most.
// Everything else stays on the cheaper/faster Haiku.
async function callClaude(content, maxTokens = 500, lang, opts = {}) {
  const model = opts.model || (lang === "ckb" ? "claude-opus-5-5" : "claude-haiku-4-5-20251001");
  // Opus 5 / Sonnet 5 think adaptively and those tokens count against max_tokens.
  const thinks = model === "claude-opus-5-5" || model === "claude-opus-5" || model === "claude-sonnet-5";
  let response;
  try {
    response = await callAiProxy({
      feature: opts.feature || "text",
      model,
      max_tokens: thinks ? maxTokens + 800 : maxTokens,
      ...(thinks ? { output_config: { effort: "low" } } : {}),
      messages: [{ role: "user", content }],
    });
  } catch (e) {
    if (e && e.quota) throw e;
    throw new Error(`network: ${e.message || e}`);
  }
  let data;
  try {
    data = await response.json();
  } catch (e) {
    throw new Error(`bad response (HTTP ${response.status}): could not parse response body`);
  }
  if (!response.ok) {
    const apiMsg = (data && data.error && data.error.message) || JSON.stringify(data).slice(0, 200);
    throw new Error(`API error (HTTP ${response.status}): ${apiMsg}`);
  }
  const blocks = data.content || [];
  const text = blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n");
  if (!text) {
    throw new Error(`empty response (stop_reason: ${data.stop_reason || "unknown"})`);
  }
  const clean = extractJsonBlock(text.replace(/```json|```/g, "").trim());
  try {
    return JSON.parse(clean);
  } catch (e) {
    const repaired = repairTruncatedItemsJson(clean);
    if (repaired) return repaired;
    throw new Error(`unparseable JSON: ${clean.slice(0, 180)}`);
  }
}

// ---------------------------------------------------------------------------
// Nutrition engine. The AI only identifies foods, portions and per-100g values;
// every number shown to the user is calculated here, so the arithmetic is exact
// and the same food + portion always gives the same result on every path
// (text, photo, live scan, upload).
// ---------------------------------------------------------------------------

// Standard values per 100 g as eaten (drinks per 100 ml), mostly USDA. For a
// matching food these override the AI's values. `units` = grams per one unit.
const FOOD_DB = {
  chicken_breast: { label: "Chicken breast, grilled/cooked, skinless", kcal: 165, p: 31, c: 0, f: 3.6 },
  chicken_thigh: { label: "Chicken thigh, cooked, skinless", kcal: 209, p: 26, c: 0, f: 10.9 },
  chicken_wings: { label: "Chicken wings, cooked, with skin", kcal: 254, p: 23.8, c: 0, f: 16.9 },
  chicken_whole: { label: "Roast/grilled chicken, meat and skin", kcal: 239, p: 27.3, c: 0, f: 13.6 },
  beef_ground: { label: "Beef, ground/minced (85% lean), cooked", kcal: 250, p: 25.9, c: 0, f: 15.4 },
  lamb: { label: "Lamb meat, cooked", kcal: 294, p: 24.5, c: 0, f: 20.9 },
  lamb_ground: { label: "Lamb, ground/minced, cooked (kebab/kofta meat)", kcal: 283, p: 24.8, c: 0, f: 19.7 },
  carp: { label: "Carp, grilled (e.g. masgouf)", kcal: 162, p: 22.9, c: 0, f: 7.2 },
  white_fish: { label: "White fish (tilapia/cod), cooked", kcal: 128, p: 26.2, c: 0, f: 2.7 },
  salmon: { label: "Salmon, cooked", kcal: 206, p: 22.1, c: 0, f: 12.4 },
  tuna_canned: { label: "Tuna, canned in water, drained", kcal: 116, p: 25.5, c: 0, f: 0.8 },
  shrimp: { label: "Shrimp, cooked", kcal: 99, p: 24, c: 0.2, f: 0.3 },
  egg: { label: "Egg, whole, boiled or plain", kcal: 155, p: 12.6, c: 1.1, f: 10.6, units: { piece: 50 } },
  white_rice: { label: "White rice, plain boiled", kcal: 130, p: 2.7, c: 28.2, f: 0.3, units: { plate: 250, cup: 158 } },
  rice_with_oil: { label: "Rice cooked with oil/butter (Kurdish/Middle Eastern style)", kcal: 155, p: 2.7, c: 28.2, f: 3.1, units: { plate: 250, cup: 158 } },
  bulgur: { label: "Bulgur (savar), cooked", kcal: 83, p: 3.1, c: 18.6, f: 0.2, units: { plate: 250, cup: 182 } },
  pasta: { label: "Pasta, cooked", kcal: 158, p: 5.8, c: 30.9, f: 0.9, units: { plate: 250, cup: 140 } },
  flatbread: { label: "Flatbread / pita / naan / samoon, white", kcal: 275, p: 9.1, c: 55.7, f: 1.2, units: { piece: 100 } },
  bread_slice: { label: "Sliced bread / toast, white", kcal: 265, p: 9, c: 49, f: 3.2, units: { slice: 30, piece: 30 } },
  potato: { label: "Potato, boiled", kcal: 87, p: 1.9, c: 20.1, f: 0.1 },
  french_fries: { label: "French fries", kcal: 312, p: 3.4, c: 41.4, f: 14.7 },
  lentils: { label: "Lentils, cooked", kcal: 116, p: 9, c: 20.1, f: 0.4 },
  chickpeas: { label: "Chickpeas, cooked", kcal: 164, p: 8.9, c: 27.4, f: 2.6 },
  hummus: { label: "Hummus", kcal: 166, p: 7.9, c: 14.3, f: 9.6 },
  feta: { label: "White cheese / feta", kcal: 264, p: 14.2, c: 4.1, f: 21.3 },
  yogurt: { label: "Plain yogurt (mast), whole milk", kcal: 61, p: 3.5, c: 4.7, f: 3.3 },
  greek_yogurt: { label: "Greek yogurt, plain, nonfat", kcal: 59, p: 10.2, c: 3.6, f: 0.4 },
  milk: { label: "Milk, whole", kcal: 61, p: 3.2, c: 4.8, f: 3.3, units: { glass: 250, cup: 240 } },
  olive_oil: { label: "Olive oil / vegetable oil", kcal: 884, p: 0, c: 0, f: 100, units: { tbsp: 14, tsp: 5 } },
  butter: { label: "Butter", kcal: 717, p: 0.9, c: 0.1, f: 81.1, units: { tbsp: 14, tsp: 5 } },
  dates: { label: "Dates", kcal: 282, p: 2.5, c: 75, f: 0.4, units: { piece: 9 } },
  banana: { label: "Banana", kcal: 89, p: 1.1, c: 22.8, f: 0.3, units: { piece: 118 } },
  apple: { label: "Apple", kcal: 52, p: 0.3, c: 13.8, f: 0.2, units: { piece: 180 } },
  orange: { label: "Orange", kcal: 47, p: 0.9, c: 11.8, f: 0.1, units: { piece: 140 } },
  almonds: { label: "Almonds", kcal: 579, p: 21.2, c: 21.6, f: 49.9 },
  walnuts: { label: "Walnuts", kcal: 654, p: 15.2, c: 13.7, f: 65.2 },
  sugar: { label: "Sugar", kcal: 387, p: 0, c: 100, f: 0, units: { tsp: 4, tbsp: 12.5 } },
  honey: { label: "Honey", kcal: 304, p: 0.3, c: 82.4, f: 0, units: { tsp: 7, tbsp: 21 } },
  cola: { label: "Cola / regular soda", kcal: 42, p: 0, c: 10.6, f: 0, units: { can: 330, glass: 250 } },
  energy_drink: { label: "Energy drink, regular (e.g. Red Bull)", kcal: 45, p: 0, c: 11, f: 0, units: { can: 250 } },
  orange_juice: { label: "Orange juice", kcal: 45, p: 0.7, c: 10.4, f: 0.2, units: { glass: 250 } },
  whey: { label: "Whey protein powder", kcal: 400, p: 80, c: 8, f: 6, units: { scoop: 30 } },
  salad: { label: "Green salad / raw vegetables, no dressing", kcal: 20, p: 1, c: 3.8, f: 0.2 },
  tomato: { label: "Tomato", kcal: 18, p: 0.9, c: 3.9, f: 0.2, units: { piece: 120 } },
  cucumber: { label: "Cucumber", kcal: 15, p: 0.7, c: 3.6, f: 0.1, units: { piece: 200 } },
};

// Grams (or ml) per unit when neither the food table nor the AI gives one.
const UNIT_GRAMS = { g: 1, ml: 1, l: 1000, kg: 1000, plate: 250, bowl: 300, cup: 200, glass: 250, can: 330, slice: 30, tbsp: 14, tsp: 5, scoop: 30 };
const FIXED_UNITS = { g: 1, ml: 1, l: 1000, kg: 1000 };

const toNum = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

// Clean up AI per-100g values: no negatives, macros can't exceed 100 g per
// 100 g, and kcal must agree with the macros (4/4/9 kcal per g) within 20%.
function sanePer100({ kcal, p, c, f }) {
  p = Math.max(p, 0); c = Math.max(c, 0); f = Math.max(f, 0);
  const sum = p + c + f;
  if (sum > 100) { p = (p * 100) / sum; c = (c * 100) / sum; f = (f * 100) / sum; }
  const macroKcal = 4 * p + 4 * c + 9 * f;
  if (macroKcal > 0 && (!(kcal > 0) || Math.abs(kcal - macroKcal) / macroKcal > 0.2)) kcal = macroKcal;
  return { kcal: Math.min(Math.max(kcal, 0), 900), p, c, f };
}

function normalizeFoodItem(raw) {
  const unit = String(raw.unit || "g").toLowerCase().trim();
  const ref = FOOD_DB[raw.ref] ? raw.ref : null;
  const db = ref ? FOOD_DB[ref] : null;
  const ai = raw.per_100g || {};
  const per100 = db
    ? { kcal: db.kcal, p: db.p, c: db.c, f: db.f }
    : sanePer100({ kcal: toNum(ai.kcal), p: toNum(ai.protein_g), c: toNum(ai.carbs_g), f: toNum(ai.fat_g) });
  const gramsPerUnit = FIXED_UNITS[unit]
    || (db && db.units && db.units[unit])
    || (toNum(raw.grams_per_unit) > 0 ? toNum(raw.grams_per_unit) : 0)
    || UNIT_GRAMS[unit] || 100;
  return { name: raw.name || "Food", unit, amount: toNum(raw.amount), gramsPerUnit, per100, ref };
}

function itemNutrition(item) {
  const factor = (toNum(item.amount) * item.gramsPerUnit) / 100;
  return {
    calories: Math.round(item.per100.kcal * factor),
    protein: Math.round(item.per100.p * factor),
    carbs: Math.round(item.per100.c * factor),
    fat: Math.round(item.per100.f * factor),
  };
}

// Sum of the per-item (rounded) values, so the total always equals what the
// rows show and what gets saved.
function sumNutrition(items) {
  return items.map(itemNutrition).reduce(
    (s, n) => ({ calories: s.calories + n.calories, protein: s.protein + n.protein, carbs: s.carbs + n.carbs, fat: s.fat + n.fat }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

function portionLabel(item) {
  return item.unit === "g" || item.unit === "ml" ? `${toNum(item.amount)}${item.unit}` : `${toNum(item.amount)} ${item.unit}`;
}

function describeItems(items) {
  return items.map((it) => `${it.name} (${portionLabel(it)})`).join(", ");
}

const FOOD_ITEM_INSTRUCTIONS = `For every food or drink give:
- "name": short name, 1-4 words.
- "ref": the key from this list if the item is clearly that food with that preparation, otherwise null:
${Object.entries(FOOD_DB).map(([k, v]) => `${k}: ${v.label}`).join("\n")}
In Kurdish/Middle Eastern home cooking rice is normally cooked with oil, so use rice_with_oil for rice unless it's described or looks plain/boiled. "Bread" means flatbread (naan/samoon) unless it's called a slice or toast.
- "unit" and "amount": the portion. Use "g" for meat, fish and most solid food; "plate" for rice, savar and pasta (never "cup" for rice); "bowl" for soup or stew; "can", "glass", "ml" or "l" for drinks; "piece" for countable items (eggs, bread, fruit, dates); "tbsp"/"tsp" for oil, butter, sugar, honey; "scoop" for protein powder. If the user stated a portion or count, use exactly that.
- "grams_per_unit": grams (ml for drinks) in ONE unit of this specific food, e.g. 1 plate of rice 250, 1 bowl of soup 300, 1 egg 50, 1 Kurdish naan 100, 1 can of Red Bull 250. Use 1 when the unit is "g".
- "per_100g": {"kcal","protein_g","carbs_g","fat_g"} per 100 g (per 100 ml for drinks) of the food as eaten, from standard food composition data (USDA-style). Include the cooking oil and sauce that are part of the dish. For a mixed dish (stew, dolma, kubba, biryani, shawarma, pizza, burger) give values for the dish as a whole.
Split a meal into separate items when they are separate foods (chicken + rice + salad); keep one mixed dish as one item.`;

const FOOD_ITEM_SHAPE = `{"name":"...","ref":null,"unit":"g","amount":0,"grams_per_unit":1,"per_100g":{"kcal":0,"protein_g":0,"carbs_g":0,"fat_g":0}}`;

// True when the text says how much: a number, or an amount/unit word
// ("whole chicken", "plate of rice", "صحن رز", "قاپێک برنج").
const AMOUNT_WORDS_EN = /\b(whole|half|quarter|one|two|three|four|five|six|seven|eight|nine|ten|dozen|couple|few|a|an|plate|plates|bowl|bowls|cup|cups|glass|glasses|mug|slice|slices|piece|pieces|pcs|spoon|spoons|spoonful|tbsp|tsp|tablespoons?|teaspoons?|can|cans|bottle|bottles|handful|scoop|scoops|serving|servings|portion|portions|small|medium|large|big|gram|grams|g|kg|kilo|ml|l|liter|litre|liters|litres|pack|packet|bar|loaf|box|sandwich)\b/i;
const AMOUNT_WORDS_AR = ["نصف", "ربع", "كامل", "واحد", "واحدة", "اثنين", "ثلاث", "أربع", "صحن", "طبق", "كوب", "كأس", "وعاء", "زبدية", "ملعقة", "ملاعق", "شريحة", "شرائح", "قطعة", "قطع", "علبة", "حبة", "حبات", "غرام", "جرام", "كيلو", "لتر", "رغيف", "حفنة", "صغير", "كبير", "وسط"];
const AMOUNT_WORDS_CKB = ["قاپ", "کاسە", "پەرداخ", "کەوچک", "پارچە", "دانە", "قوتو", "گرام", "کیلۆ", "لیتر", "نیو", "تەواو", "یەک", "دوو", "چوار", "پێنج", "مشت", "بچووک", "گەورە", "ناوەند"];
function hasMeasurement(text) {
  const s = String(text || "").trim();
  if (/[0-9٠-٩۰-۹]/.test(s)) return true;
  if (AMOUNT_WORDS_EN.test(s)) return true;
  if (AMOUNT_WORDS_AR.some((w) => s.includes(w)) || AMOUNT_WORDS_CKB.some((w) => s.includes(w))) return true;
  // Short words that would match inside other words: only as whole words.
  const tokens = s.split(/[\s،,]+/);
  if (tokens.some((w) => ["سێ", "نص", "غ", "مل"].includes(w))) return true;
  // Kurdish "-ێک" / "-یەک" ending means "one" (مریشکێک = one chicken).
  return tokens.some((w) => /(ێک|یەک|ێکی|یەکی)$/.test(w));
}

async function parseMealPortions(foodName, mealType) {
  const prompt = `List the foods in this ${mealType} the user described, with a realistic portion for each.
Food: "${foodName}"

${FOOD_ITEM_INSTRUCTIONS}
Write each "name" in the same language the user wrote in.

Respond with ONLY compact raw JSON, no markdown, no explanation:
{"items":[${FOOD_ITEM_SHAPE}]}
At most 6 items.`;
  const r = await callClaude(prompt, 1000, undefined, { feature: "text" });
  return (r.items || []).map(normalizeFoodItem);
}

// Photos use Sonnet: recognising food and judging portion size from a picture
// is where a stronger model makes the biggest difference.
async function parsePhotoPortions(base64Data, mimeType, mealType) {
  const content = [
    { type: "image", source: { type: "base64", media_type: mimeType, data: base64Data } },
    {
      type: "text",
      text: `Identify the foods in this photo of a ${mealType} and estimate each portion from what is visible. Judge size against the plate, cutlery, glass or hand in the photo; a standard dinner plate is about 26 cm across.

${FOOD_ITEM_INSTRUCTIONS}

Respond with ONLY compact raw JSON, no markdown, no explanation:
{"items":[${FOOD_ITEM_SHAPE}]}
At most 6 items. If there is no food in the photo, return {"items":[]}.`,
    },
  ];
  const r = await callClaude(content, 1400, undefined, { model: "claude-sonnet-5", feature: "upload" });
  return (r.items || []).map(normalizeFoodItem);
}

async function estimateItemsFromImage(base64Data, mimeType, feature = "scan") {
  const content = [
    { type: "image", source: { type: "base64", media_type: mimeType, data: base64Data } },
    {
      type: "text",
      text: `Look carefully at this plate of food and identify every distinct food item on it separately (e.g. if it's chicken with vegetables, list "chicken", "tomatoes", "corn" as separate items, not one combined item). Estimate each portion from what is visible, judging size against the plate, cutlery or hand; a standard dinner plate is about 26 cm across.

For each item's position, this matters a lot — a marker will be drawn at exactly the x,y you give, directly on top of the photo, so it must land ON that specific item and not on a neighboring one:
- Look at where THAT item's own pixels actually are, not where a similar or nearby item is.
- Small or scattered items (corn kernels, herbs, seeds, diced pieces) are easy to mix up with whatever is next to them — find a spot that is clearly and only that item before deciding on x,y.
- x/y are percentages 0-100 (0,0 = top-left of the photo), marking the center of a visible patch of that item.

${FOOD_ITEM_INSTRUCTIONS}
Also give one representative "emoji" per item.

Respond with ONLY compact raw JSON, no markdown, no explanation, in this exact shape:
{"items":[{"name":"...","ref":null,"unit":"g","amount":0,"grams_per_unit":1,"per_100g":{"kcal":0,"protein_g":0,"carbs_g":0,"fat_g":0},"x":0,"y":0,"emoji":"🍗"}]}
At most 6 items, fewer if the plate is simple. If there is no food in the photo, return {"items":[]}.`,
    },
  ];
  const r = await callClaude(content, 1800, undefined, { model: "claude-sonnet-5", feature });
  return (r.items || []).map((raw) => ({ ...normalizeFoodItem(raw), x: raw.x, y: raw.y, emoji: raw.emoji }));
}

const WEEKDAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
function todayWeekdayKey() {
  return WEEKDAY_KEYS[(new Date().getDay() + 6) % 7];
}
function addDaysISO(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  return todayISO(new Date(y, m - 1, d + n));
}
function weekdayKeyOf(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return WEEKDAY_KEYS[(new Date(y, m - 1, d).getDay() + 6) % 7];
}
// Each day off pushes the whole weekly schedule (rest days included) one day
// later: a date runs the workout originally scheduled `shift` days earlier,
// where shift = days off taken before that date.
function shiftedSchedule(offDays, dateISO = todayISO()) {
  const shift = (offDays || []).filter((d) => d < dateISO).length;
  return { shift, restingToday: (offDays || []).includes(dateISO), weekdayKey: weekdayKeyOf(addDaysISO(dateISO, -shift)) };
}

const FOCUS_AREAS = ["whole", "shoulders", "arms", "chest", "back", "core", "legs"];
const FOCUS_AREA_LABEL_EN = {
  whole: "no particular area — train everything evenly", shoulders: "shoulders", arms: "arms",
  chest: "chest", back: "back", core: "core / abs", legs: "legs and glutes",
};
// Plain-English description of each of the 5 onboarding goals, for AI prompts (not shown in UI directly).
const GOAL_DESC_EN = {
  lose: "lose weight / fat loss with muscle retention",
  maintain: "maintain current weight, general fitness",
  gain: "gain weight and build muscle (moderate surplus)",
  leanGain: "gain weight and build muscle with a lean/controlled surplus, minimizing fat gain",
  recomp: "body recomposition — build muscle and lose fat at the same time, via a small deficit and very high protein",
};
// Maps a goal key to the translation key holding its UI label (for display, not AI prompts).
const GOAL_LABEL_KEY = { lose: "goal_lose", maintain: "goal_maintain", gain: "goal_gain", leanGain: "goal_lean_gain", recomp: "goal_recomp" };

const GOAL_TRAINING_STYLE = {
  lose: "Favor moderate-to-higher rep ranges (10-15) with shorter rest periods, mixing compound lifts with higher-rep accessory work. The calorie deficit is what drives fat loss — training's job here is preserving muscle and keeping metabolic demand reasonably high, not chasing maximal strength. On 2-3 of the days, add a 10-20 minute cardio finisher as the last exercise (e.g. {\"name\":\"Incline Treadmill Walk\",\"sets\":1,\"reps\":\"15 min\"}, or brisk walking / jump rope at home).",
  maintain: "Use a balanced mix of rep ranges (8-15) across compound and accessory work. This is general fitness upkeep, not a specialized phase — nothing needs to be pushed to an extreme.",
  gain: "Favor moderate rep ranges (8-12) on compound lifts and slightly higher (10-15) on accessories, with generous overall volume. There's a comfortable calorie surplus to fuel recovery, so more total weekly work is appropriate and well tolerated.",
  leanGain: "Prioritize compound lifts in the 6-10 rep range for strength-and-size efficiency, with accessories in the 8-12 range. Keep volume purposeful rather than maximal — the surplus is smaller than a standard bulk, so every set should earn its place rather than just adding junk volume.",
  recomp: "Prioritize compound lifts in the 6-10 rep range with genuine progressive overload — that's what preserves and builds muscle while in a deficit. Keep total weekly volume moderate rather than high, since recovery capacity is reduced on a deficit, and favor a structure (full-body or upper/lower) where each muscle group still gets trained at least twice a week rather than a very high-frequency body-part split.",
};

// How hard / complex the program is, by experience level.
const EXPERIENCE_STYLE = {
  beginner: "BEGINNER — keep it simple and safe. Use full-body or upper/lower workouts with 4-5 exercises each and 2-3 sets per exercise. Pick easy-to-learn movements: machines, dumbbells and basic bodyweight moves (e.g. leg press, machine chest press, lat pulldown, goblet squat, push-ups, seated row). No advanced techniques (no drop sets, supersets or training to failure) — stop every set with 2-3 reps still in the tank. Week-to-week progress = small, steady increases.",
  intermediate: "INTERMEDIATE — 5-6 exercises per workout, 3-4 sets each, a mix of free weights and machines. Train every muscle about twice a week. Stop most sets 1-2 reps before failure; supersets on accessory exercises are fine.",
  advanced: "ADVANCED — 6-7 exercises per workout, 3-5 sets each. Start with heavy compound lifts, then higher-volume accessories (about 12-20 hard sets per muscle per week). Use intensity techniques (drop sets, rest-pause, supersets) on the last set of accessory exercises, especially for focus areas.",
};

// The person's body, daily life and calorie targets, plus what they mean for
// training — so two people only get the same plan when their profiles match.
const ACTIVITY_DESC_EN = {
  sedentary: "sits most of the day (desk job, little walking)",
  light: "lightly active day to day",
  moderate: "moderately active day to day",
  active: "very active day to day (on their feet a lot)",
  very: "extremely active day to day (physical job or lots of sport)",
};
function trainingProfileNote(profile) {
  if (!profile) return "";
  const targets = computeTargets(profile);
  const bmi = calcBMI(profile.weight, profile.height);
  const whtr = calcWHtR(profile.waist, profile.height);
  const balance = targets.calorieTarget - targets.tdee;
  const facts = [
    profile.gender && `Sex: ${profile.gender}`,
    profile.weight && profile.height && `Body: ${profile.weight} kg, ${profile.height} cm${bmi ? `, BMI ${bmi.toFixed(1)}` : ""}`,
    whtr && `Waist: ${profile.waist} cm (waist-to-height ratio ${whtr.toFixed(2)})`,
    profile.activity && `Outside training: ${ACTIVITY_DESC_EN[profile.activity] || profile.activity}`,
    `Daily calories: ${targets.calorieTarget} kcal (maintenance ~${targets.tdee} kcal, so a ${balance < 0 ? `${-balance} kcal deficit` : balance > 0 ? `${balance} kcal surplus` : "maintenance intake"}), protein target ${targets.proteinTarget} g/day`,
  ].filter(Boolean);
  const rules = [];
  if (bmi && bmi >= 30) rules.push("Higher body weight: use low-impact, joint-friendly choices — no jumping, burpees or running intervals; use cycling, incline walking, rowing or elliptical for cardio; favor machines and supported exercises that are kind to knees and lower back; add regular cardio for health.");
  else if (bmi && bmi >= 25 && (profile.goal === "lose" || profile.goal === "recomp")) rules.push("Somewhat above a healthy weight while trying to lose fat: include a little more cardio (2-3 short sessions a week) and keep jumping moves to a minimum.");
  if (bmi && bmi < 18.5) rules.push("Underweight: keep cardio to a minimum and build the plan around compound strength lifts to add muscle.");
  if (whtr && whtr >= 0.5) rules.push("High waist-to-height ratio (belly fat, a health risk): include regular cardio / daily steps and core strengthening.");
  if (profile.activity === "sedentary") rules.push("Sits most of the day: add mobility for hips and upper back and posture work (rows, face pulls, glute bridges), and start week 1 a little easier so the body can adapt.");
  if (profile.activity === "active" || profile.activity === "very") rules.push("Already very active outside the gym: keep extra cardio low and watch total fatigue — recovery matters more than extra volume.");
  if (balance <= -400) rules.push("Large calorie deficit: keep volume moderate (recovery is limited) and prioritize heavy compound lifts to protect muscle.");
  if (balance >= 250) rules.push("Eating in a surplus: they can recover from more volume, so use the higher end of the set ranges.");
  return `\nPERSON: ${facts.join(" | ")}\n${rules.length ? `Because of this person's profile:\n- ${rules.join("\n- ")}\n` : ""}Use ALL of these details — not just the goal — to choose exercises, volume, cardio and progression, so this plan fits this specific person. In the summary, mention 1-2 personal reasons why the plan is built this way (e.g. their activity level, weight or calorie target).\n`;
}

const INJURY_RULES_EN = {
  knees: "KNEES — AVOID: deep loaded squats, lunges, jumping, running and fast direction changes. USE INSTEAD: leg press in a short, pain-free range, box squats to a bench, hip-dominant moves (hip thrust, glute bridge, light-moderate Romanian deadlift), hamstring curls; cardio on the bike, elliptical or incline walking. STRENGTHEN (on every leg day, 2-3 of these): light leg extensions with a slow 3-second lowering, wall sits (20-40 s), low step-ups (15-20 cm box), and side-hip work for knee alignment (clamshells, banded side walks, side-lying leg raises) — strong thighs and hips protect the knee. WARM-UP: 5-10 minutes on the bike before leg training.",
  lowerBack: "LOWER BACK — AVOID: heavy barbell deadlifts, bent-over barbell rows, good mornings, heavy back squats, sit-ups and any loaded twisting. USE INSTEAD: chest-supported or machine rows, leg press, hip thrusts, goblet squat with light load. STRENGTHEN (on 2-3 days a week): core stability that keeps the spine still — bird dog, dead bug, side plank, front plank, Pallof press — plus glute bridges and light back extensions. WARM-UP: cat-cow, hip mobility and 5 minutes of walking.",
  shoulders: "SHOULDERS — AVOID: behind-the-neck presses or pulldowns, upright rows, dips, heavy barbell overhead pressing and very wide-grip bench press. USE INSTEAD: neutral-grip dumbbell presses, landmine press, cable and machine presses with a comfortable range. STRENGTHEN (on every upper-body day, 2 of these): rotator cuff and upper back — band or cable external rotations, face pulls, rear-delt flyes, scapular retractions, Y-T-W raises with light weight. WARM-UP: arm circles, band pull-aparts and light external rotations.",
  wrists: "WRISTS / ELBOWS — AVOID: skull crushers, heavy straight-bar curls and presses, push-ups on flat palms, and heavy grip-crushing work. USE INSTEAD: dumbbells, cables and machines with a neutral (palms-facing) grip, push-ups on handles or fists. STRENGTHEN (2-3 days a week, light): wrist curls and reverse wrist curls, slow eccentric wrist extensions, and grip work with light load. WARM-UP: wrist circles and gentle forearm stretches.",
  neck: "NECK — AVOID: heavy shrugs, behind-the-neck movements, headstands and anything loading the head or neck; no straining with the neck forward. USE INSTEAD: supported exercises (machines, chest-supported rows) and a neutral neck on every lift. STRENGTHEN (2-3 days a week): chin tucks, face pulls, light band rows and posture work for the upper back. WARM-UP: slow neck turns and shoulder rolls.",
};
// Shared rules for anyone who reports pain.
const PAIN_RULES_EN = "PAIN RULES (put a short version of these in the summary): mild discomfort up to about 3 out of 10 is OK; sharp pain, or pain that is worse the next morning, means stop that exercise and use an easier option. Progress the exercises that load the painful area more slowly than the rest of the program (smaller weekly increases, no training to failure on them). Use controlled tempos (about 3 seconds lowering) for those exercises. If pain keeps coming back or gets worse, see a doctor or physiotherapist.";
const SESSION_RULE_EN = {
  30: "about 30 minutes: 3-4 exercises, use supersets for accessories, short rests",
  45: "about 45 minutes: 4-5 exercises",
  60: "about 60 minutes: 5-6 exercises",
  90: "about 90 minutes: 6-8 exercises",
};

async function generateTrainingProgram({ goal, experience, equipment, weekdays, focusAreas, age, lang, profile, injuries, sessionMinutes, previousPlan }) {
  const activeFocus = (focusAreas || []).filter((f) => f && f !== "whole");
  const isFatLossGoal = goal === "lose" || goal === "recomp";
  const isBeginner = experience === "beginner";
  const focusNote = activeFocus.length
    ? `\nFOCUS AREAS: ${activeFocus.map((f) => FOCUS_AREA_LABEL_EN[f] || f).join(", ")}. The person wants these to grow faster, so make them the clear priority:
- Train each focus area at least 2 times per week if the number of days allows it.
- On every day that trains a focus area, put its exercises FIRST (while fresh) and make them ${isBeginner ? "noticeably harder than the rest of the body, but still beginner-safe: 1 extra exercise for it and 3 sets, no training to failure" : "hard and aggressive: 2-3 exercises for it, 4 sets each, heavier loads, the last set taken close to failure" + (experience === "advanced" ? ", plus a drop set or rest-pause on the last set" : "")}.
- Give each focus area about 30-50% more weekly sets than the non-focus muscles.
- If two focus areas are trained on the same day (e.g. chest and shoulders on a push day), train BOTH hard on that day, lead with the bigger muscle (chest before shoulders, back before arms, legs before core), and make room by cutting non-focus accessory work on that day — keep the day to at most 8 exercises.
- Still train every other muscle group normally — no gaps.
- Name the focus in that day's title (e.g. "Push — Chest & Shoulders focus").${isFatLossGoal ? "\nNote: fat loss happens across the whole body from the calorie deficit, not only in these areas — the extra work builds and shapes the focus muscles." : ""}\n`
    : `\nNO FOCUS AREA (whole body): the program must be BALANCED — give every major muscle group (chest, back, shoulders, arms, legs/glutes, core) roughly equal weekly sets and train each about twice a week where the days allow. Don't favor any one area.\n`;
  const activeInjuries = (injuries || []).filter((i) => INJURY_RULES_EN[i]);
  const injuryNote = activeInjuries.length
    ? `\nINJURIES / PAIN — this overrides every other instruction. For each area: avoid what hurts it, use the safer options, AND add the strengthening exercises listed (they count as part of the day's exercises):\n- ${activeInjuries.map((i) => INJURY_RULES_EN[i]).join("\n- ")}\n${PAIN_RULES_EN}\nPut the injury warm-up into the \"warmup\" of the days that train that area.\n`
    : "";
  const sessionNote = SESSION_RULE_EN[sessionMinutes]
    ? `\nTIME: every workout must fit in ${SESSION_RULE_EN[sessionMinutes]} (warm-up and rests included). If this conflicts with the exercise count for their experience level, the time limit wins.\n`
    : "";
  const prevDays = previousPlan && (previousPlan.days || []).length
    ? previousPlan.days.map((d) => `${d.weekday}: ${(d.exercises || []).map((e) => e.name).join(", ")}`).join("; ")
    : "";
  const previousNote = prevDays
    ? `\nNEXT BLOCK: this person just finished a 4-week block of training. Their previous plan was: ${prevDays}. Build the NEXT block so they keep progressing: keep the main compound lifts (so they can track strength), change 1-2 accessory exercises per day for fresh stimulus, and make it a bit more demanding than before (one extra set on key lifts or slightly heavier rep ranges)${previousPlan.goal && previousPlan.goal !== goal ? " — but their goal has changed, so rebuild the split around the new goal first" : ""}${previousPlan.experience && previousPlan.experience !== experience ? " — and adjust to their new experience level" : ""}.\n`
    : "";
  const dayCount = (weekdays || []).length;
  const daysNote = isBeginner && dayCount > 4
    ? `\nThis beginner chose ${dayCount} training days. Beginners recover slower: make at most 3-4 of them real strength workouts and make the others light days (20-30 min brisk walking or easy cardio, plus mobility and core). Never put hard strength workouts on more than 2 days in a row.\n`
    : dayCount >= 6
      ? `\nWith ${dayCount} training days, make sure no muscle group is trained hard on two days in a row, and make one day lighter (cardio, mobility, core).\n`
      : "";
  const ageNote = age
    ? age >= 50
      ? `\nThis person is ${age} years old. Favor joint-friendly variations and controlled tempos where a lower-impact option exists without sacrificing effectiveness (e.g. leg press or goblet squat alongside/instead of only heavy barbell back squat, machine or cable variations for pressing/pulling where reasonable), and keep the progression notes a bit more conservative week to week.\n`
      : age <= 19
        ? `\nThis person is ${age} years old (a younger trainee). Emphasize solid technique and controlled progression over maximal loading, and keep the exercise selection to well-established, safe movements for someone newer to structured training.\n`
        : `\nThis person is ${age} years old.\n`
    : "";
  const langName = CHAT_LANG_NAMES[lang] || "English";
  const langNote = lang && lang !== "en"
    ? `\nWrite all prose in this response in ${langName} — the splitName, every day's title, every progression note, and the summary. The ONLY exception is the exercise names themselves (the "name" field of each exercise, e.g. "Barbell Bench Press", "Bent-Over Row") — always keep those in English exactly as commonly used in gyms worldwide, even though everything else is in ${langName}, since that's the universal/searchable form people look up.\n`
    : "";
  const ckbVocabNote = lang === "ckb"
    ? `\nUse these exact Kurdish Sorani fitness terms (native speakers flagged the alternatives as wrong, garbled, or unnatural Persian loanwords): "ڕاهێنانی جومگەیی" for a compound exercise (not "تمرینی گشتیکراو"), "دووبارەبوونەوە" for reps (not "دارشتن"), "قەبارە" for training volume (not "حەجم"), "ڕاهێنان" for training/workout (not the Persian loanword "تمرین"). When explaining RPE or "reps in reserve", keep "RPE" and "RIR" as their English acronyms with a short, clear Kurdish explanation around them (e.g. "RPE 7-8" or "٢-٣ دووبارەبوونەوە لە توانادا بمێنێتەوە (RIR)") rather than translating them into an awkward literal phrase.\n`
    : "";
  const goalStyle = GOAL_TRAINING_STYLE[goal] || GOAL_TRAINING_STYLE.maintain;
  const promptText = `You are a certified strength & conditioning coach. Design a repeating weekly workout split for this person:
Goal: ${GOAL_DESC_EN[goal] || goal}
${trainingProfileNote(profile)}Training approach for this specific goal: ${goalStyle}
Experience level: ${experience}
How to train at this level: ${EXPERIENCE_STYLE[experience] || EXPERIENCE_STYLE.intermediate}
Where they train: ${equipment === "gym" ? "a full gym with machines and free weights" : "at home with minimal/no equipment (bodyweight, maybe light dumbbells)"}
Training days (fixed weekly schedule): ${weekdays.join(", ")}
${focusNote}${daysNote}${injuryNote}${sessionNote}${previousNote}${ageNote}${langNote}${ckbVocabNote}
Design ONE workout for each of those training days (a sensible split like push/pull/legs, upper/lower, a body-part split, or full-body depending on the number of days, the goal's training approach above, and any focus areas above), reused every week for 4 weeks with the progression notes below driving intensity changes. Keep each workout to the exercise count given for their experience level above (never more than 8), and prefer common, well-known exercise names (e.g. "Barbell Bench Press", "Bent-Over Row", "Leg Press") so they're easy to recognize. Make sure the split as a whole gives complete, well-rounded coverage across the week with no gaps — don't skip muscle groups just because they're smaller: include direct core/abs work (e.g. plank, cable crunch, hanging leg raise) on at least one day, calves on at least one leg day, and some forearm/grip work where it naturally fits (e.g. on a pull or arm day) — fit these in as 1 of the 5-7 exercises on the most relevant day(s) rather than skipping them entirely. Set each exercise's sets/reps to actually match the goal's training approach above, not a generic default. Also give a one-line progression note for each of the 4 weeks that reflects this goal specifically (e.g. how to increase difficulty week to week, with week 4 as a lighter deload week).
Respond with ONLY compact raw JSON, no markdown, no explanation, in this exact shape:
{"splitName":"short name for this split","days":[{"weekday":"monday","title":"short workout title","warmup":"one short sentence","exercises":[{"name":"exercise name","sets":3,"reps":"8-12","rest":90}]}],"progression":[{"week":1,"note":"short note"},{"week":2,"note":"..."},{"week":3,"note":"..."},{"week":4,"note":"..."}],"summary":"1-2 sentence overview of the plan and how to approach it safely"}
"rest" is the rest between sets in SECONDS, matched to the goal and the exercise: heavy compound lifts 120-180, other strength work 90, accessories 60, fat-loss accessories 45-60, cardio 0. "warmup" is one short sentence for that day's muscles (e.g. 5 minutes on the bike, then 2 light sets of the first exercise).
The "weekday" field must be exactly one of: ${weekdays.join(", ")} (lowercase English, even when writing in another language) — exactly one entry for each of those days.`;

  let last = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    // The plan follows many rules at once and is used for 4 weeks, so it gets a stronger model:
    // Sonnet 5 for English/Arabic (Kurdish already uses Opus 5 inside callClaude).
    const r = await callClaude(promptText, 2600, lang, { feature: "training", ...(lang === "ckb" ? {} : { model: "claude-sonnet-5" }) });
    const days = (r && r.days) || [];
    const got = new Set(days.map((d) => String(d.weekday || "").toLowerCase().trim()));
    if (weekdays.every((w) => got.has(w)) && days.every((d) => (d.exercises || []).length > 0)) return r;
    last = r;
  }
  return last;
}

const KURDISH_MAIN_DISHES = [
  { name: "Brinj u Shlê (برنج و شلە)", portion: "1 plate rice + 1 bowl stew", cal: [550, 680], protein: [25, 35] },
  { name: "Brinj u Bamya (برنج و بامیە)", portion: "1 plate rice + 1 bowl stew", cal: [550, 650], protein: [28, 35] },
  { name: "Brinj u Fasolia (برنج و فاصۆلیا)", portion: "1 plate rice + 1 bowl stew", cal: [600, 700], protein: [32, 40] },
  { name: "Nokaw (نۆکاو / شلەی نۆک)", portion: "1 bowl chickpea soup with lamb shank", cal: [500, 650], protein: [35, 45] },
  { name: "Brinj u Singi Mirîşk (برنج و سنگی مریشک)", portion: "200g chicken breast + 1 plate plain rice", cal: [450, 550], protein: [45, 52] },
  { name: "Brinj u Rani Mirîşk (برنج و ڕانی مریشک)", portion: "1 bone-in thigh/leg + 1 plate rice", cal: [580, 700], protein: [35, 42] },
  { name: "Kfta (کفتەی گۆشت)", portion: "2 large kfta in broth", cal: [500, 650], protein: [28, 36] },
  { name: "Chlfray (چلفرای)", portion: "1 medium plate stir-fried beef/lamb (~250g)", cal: [450, 580], protein: [32, 40] },
  { name: "Goştî Brjaw (گۆشتی برژاو / Grilled Tikka)", portion: "2 skewers (200g meat) + bread", cal: [550, 700], protein: [42, 52] },
  { name: "Balî Brjaw (باڵی برژاو / Grilled Chicken Wings)", portion: "6-8 pieces (250g meat)", cal: [500, 650], protein: [40, 48] },
  { name: "Masî Brjaw (ماسی برژاو / Grilled Fish)", portion: "~500g meat from a whole grilled fish", cal: [750, 950], protein: [90, 110] },
  { name: "Yaprax / Dolma (یەپراخ / دۆڵمە)", portion: "6-8 stuffed veggies/leaves", cal: [650, 850], protein: [22, 30] },
  { name: "Shifta (شفتە)", portion: "3-4 patties + bread", cal: [500, 600], protein: [30, 38] },
  { name: "Chicken Biryani (بریانی مریشک)", portion: "1 large serving plate", cal: [650, 800], protein: [35, 45] },
  { name: "Quzî (قوزی گۆشت)", portion: "1 shank over rice", cal: [850, 1100], protein: [55, 70] },
  { name: "Kubba Boiled (کوبەی کوڵاو)", portion: "2 medium pieces", cal: [400, 500], protein: [20, 25] },
  { name: "Kubba Fried (کوبەی سۆراوە)", portion: "2 medium pieces", cal: [550, 650], protein: [22, 26] },
  { name: "Sawar (ساوار)", portion: "1 medium bowl", cal: [300, 380], protein: [8, 12] },
  { name: "Pacha (پاچە)", portion: "1 full bowl with broth", cal: [900, 1200], protein: [60, 80] },
  { name: "Tashrib (تشریب)", portion: "1 bowl bread + broth + meat", cal: [600, 750], protein: [42, 50] },
];
const KURDISH_BREAKFAST_DISHES = [
  { name: "Helka u Ron (هێلکە و ڕۆن)", portion: "3 fried eggs + 1/2 flatbread", cal: [400, 520], protein: [20, 24] },
  { name: "Mexlemey Sewza (مێخلەمەی سەوزە)", portion: "3-egg herb/veggie omelet + 1/2 bread", cal: [350, 450], protein: [18, 22] },
  { name: "Mexlemey Qîma (مێخلەمەی قیمە)", portion: "3 eggs + 100g minced meat + 1/2 bread", cal: [550, 700], protein: [35, 42] },
  { name: "Panîr u Mreba (پەنیر و مربا)", portion: "60g fresh cheese + 2 tbsp jam + 1/2 bread", cal: [380, 480], protein: [14, 18] },
  { name: "Mast (ماست)", portion: "1 medium bowl (250g)", cal: [150, 180], protein: [8, 10] },
  { name: "Qaymax u Hengwîn (قەیماغ و هەنگوین)", portion: "3 tbsp cream + honey + 1/2 bread", cal: [500, 650], protein: [8, 12] },
  { name: "Nisk (نیسک)", portion: "1 bowl (300ml)", cal: [180, 240], protein: [12, 15] },
  { name: "Kahî (کاهی)", portion: "1 pastry slice", cal: [350, 450], protein: [4, 6] },
  { name: "Panîr u Sewzayî (پەنیر و سەوزایی)", portion: "50g fresh cheese + 1/2 bread", cal: [300, 380], protein: [14, 18] },
];
function estimateMacrosFromCalProtein(calories, proteinG) {
  const proteinCal = proteinG * 4;
  const remaining = Math.max(calories - proteinCal, 0);
  return { carbs: Math.round((remaining * 0.6) / 4), fat: Math.round((remaining * 0.4) / 9) };
}
const ARABIC_DISHES = [
  { name: "Mandi (مندي / Chicken or Lamb Mandi)", portion: "1 plate rice + meat", cal: [650, 900], protein: [40, 55], mealHint: "main" },
  { name: "Kabsa (كبسة)", portion: "1 plate rice + chicken", cal: [600, 850], protein: [38, 50], mealHint: "main" },
  { name: "Maqluba (مقلوبة)", portion: "1 plate", cal: [550, 750], protein: [25, 38], mealHint: "main" },
  { name: "Shawarma Wrap (شاورما)", portion: "1 wrap", cal: [450, 650], protein: [28, 40], mealHint: "main" },
  { name: "Falafel (فلافل)", portion: "5-6 pieces + bread", cal: [400, 550], protein: [14, 20], mealHint: "main" },
  { name: "Hummus w Khubz (حمص وخبز)", portion: "1 bowl hummus + bread", cal: [350, 500], protein: [12, 18], mealHint: "main" },
  { name: "Mansaf (منسف)", portion: "1 plate rice + lamb + jameed", cal: [700, 950], protein: [45, 60], mealHint: "main" },
  { name: "Kibbeh (كبة)", portion: "3-4 pieces", cal: [450, 600], protein: [20, 28], mealHint: "main" },
  { name: "Fattoush Salad (فتوش)", portion: "1 bowl", cal: [180, 280], protein: [5, 8], mealHint: "main" },
  { name: "Tabbouleh (تبولة)", portion: "1 bowl", cal: [150, 250], protein: [4, 7], mealHint: "main" },
  { name: "Grilled Shish Tawook (شيش طاووق)", portion: "2 skewers + rice", cal: [500, 700], protein: [42, 55], mealHint: "main" },
  { name: "Ful Medames (فول مدمس)", portion: "1 bowl + bread", cal: [350, 480], protein: [16, 22], mealHint: "breakfast" },
  { name: "Manakish Zaatar (مناقيش زعتر)", portion: "1 flatbread", cal: [300, 450], protein: [8, 12], mealHint: "breakfast" },
  { name: "Shakshuka (شكشوكة)", portion: "2 eggs in sauce + bread", cal: [350, 500], protein: [18, 24], mealHint: "breakfast" },
  { name: "Labneh w Zaytoun (لبنة وزيتون)", portion: "1 bowl labneh + olives + bread", cal: [300, 420], protein: [12, 16], mealHint: "breakfast" },
];
const COMMON_DISHES = [
  { name: "Grilled Chicken Breast + Rice", portion: "200g breast + 1 cup rice", cal: [450, 550], protein: [45, 52], mealHint: "main" },
  { name: "Grilled Salmon + Veg", portion: "180g salmon + vegetables", cal: [400, 550], protein: [38, 46], mealHint: "main" },
  { name: "Beef Steak + Potatoes", portion: "200g steak + potatoes", cal: [600, 800], protein: [45, 58], mealHint: "main" },
  { name: "Spaghetti Bolognese", portion: "1 plate", cal: [550, 750], protein: [25, 35], mealHint: "main" },
  { name: "Margherita Pizza", portion: "2 slices", cal: [500, 700], protein: [20, 28], mealHint: "main" },
  { name: "Cheeseburger", portion: "1 burger", cal: [500, 750], protein: [25, 35], mealHint: "main" },
  { name: "Caesar Salad + Chicken", portion: "1 bowl", cal: [350, 500], protein: [28, 38], mealHint: "main" },
  { name: "Tuna Sandwich", portion: "1 sandwich", cal: [350, 500], protein: [22, 30], mealHint: "main" },
  { name: "Chicken Shawarma Plate", portion: "1 plate + rice", cal: [550, 750], protein: [40, 52], mealHint: "main" },
  { name: "Lentil Soup + Bread", portion: "1 bowl + bread", cal: [300, 450], protein: [14, 20], mealHint: "main" },
  { name: "Greek Yogurt + Granola", portion: "1 bowl", cal: [300, 420], protein: [18, 24], mealHint: "breakfast" },
  { name: "Oatmeal + Banana + PB", portion: "1 bowl", cal: [350, 480], protein: [12, 18], mealHint: "breakfast" },
  { name: "Scrambled Eggs + Toast", portion: "3 eggs + 2 toast", cal: [350, 480], protein: [20, 26], mealHint: "breakfast" },
  { name: "Protein Smoothie", portion: "1 large glass", cal: [250, 400], protein: [25, 35], mealHint: "breakfast" },
  { name: "Avocado Toast + Egg", portion: "2 slices + 1 egg", cal: [350, 480], protein: [14, 20], mealHint: "breakfast" },
  { name: "Pancakes + Syrup", portion: "3 pancakes", cal: [400, 600], protein: [8, 14], mealHint: "breakfast" },
];
function toLogDishes(list, defaultHint) {
  return list.map((d) => {
    const calories = Math.round((d.cal[0] + d.cal[1]) / 2);
    const protein = Math.round((d.protein[0] + d.protein[1]) / 2);
    const { carbs, fat } = estimateMacrosFromCalProtein(calories, protein);
    return { name: d.name, calories, protein, carbs, fat, mealHint: d.mealHint || defaultHint };
  });
}
const KURDISH_LOG_DISHES = [
  ...toLogDishes(KURDISH_BREAKFAST_DISHES.map((d) => ({ ...d, mealHint: "breakfast" }))),
  ...toLogDishes(KURDISH_MAIN_DISHES.map((d) => ({ ...d, mealHint: "main" }))),
];
const ALL_LOG_DISHES = [
  ...KURDISH_LOG_DISHES,
  ...toLogDishes(ARABIC_DISHES),
  ...toLogDishes(COMMON_DISHES),
];

async function translatePlanText(plan, targetLang) {
  const langName = CHAT_LANG_NAMES[targetLang] || "English";
  const payload = {
    splitName: plan.splitName || "",
    dayTitles: (plan.days || []).map((d) => d.title || ""),
    progression: (plan.progression || []).map((p) => p.note || ""),
    summary: plan.summary || "",
    mealDayStyles: (plan.mealIdeas || []).map((d) => d.style || ""),
    mealIdeasFlat: (plan.mealIdeas || []).flatMap((d) => (d.meals || []).map((m) => m.idea || "")),
  };
  const prompt = `Translate the text values in this fitness-app JSON data into ${langName}. Rules:
- Translate all prose naturally and fluently into ${langName} — don't leave anything in its original language.
- If a meal idea already names a specific traditional dish by its proper name (e.g. a Kurdish dish name, possibly already in Kurdish script), keep that specific dish name exactly as given rather than translating it — but still translate any surrounding description around it.
- Keep every array the exact same length and order as given, one output string per input string.

INPUT:
${JSON.stringify(payload)}

Respond with ONLY compact JSON, no markdown, no explanation, in this exact shape:
{"splitName":"...","dayTitles":["..."],"progression":["..."],"summary":"...","mealDayStyles":["..."],"mealIdeasFlat":["..."]}`;
  return callClaude(prompt, 2200, targetLang, { feature: "training" });
}
function applyTranslatedPlanText(plan, translated) {
  const days = (plan.days || []).map((d, i) => ({ ...d, title: (translated.dayTitles && translated.dayTitles[i]) ?? d.title }));
  const progression = (plan.progression || []).map((p, i) => ({ ...p, note: (translated.progression && translated.progression[i]) ?? p.note }));
  let flatIdx = 0;
  const mealIdeas = (plan.mealIdeas || []).map((day, di) => ({
    ...day,
    style: (translated.mealDayStyles && translated.mealDayStyles[di]) ?? day.style,
    meals: (day.meals || []).map((m) => {
      const idea = (translated.mealIdeasFlat && translated.mealIdeasFlat[flatIdx]) ?? m.idea;
      flatIdx++;
      return { ...m, idea };
    }),
  }));
  return {
    ...plan,
    splitName: translated.splitName ?? plan.splitName,
    summary: translated.summary ?? plan.summary,
    days, progression, mealIdeas,
  };
}

async function generateExerciseAlternatives({ exerciseName, equipment, context = {} }) {
  const ctx = [
    context.experience && `Their experience level is ${context.experience}${context.experience === "beginner" ? " — only suggest simple, easy-to-learn exercises (machines, dumbbells, cables)" : ""}.`,
    context.goal && `Their goal: ${GOAL_DESC_EN[context.goal] || context.goal}.`,
    context.bmi && context.bmi >= 30 && "They have a higher body weight — only low-impact, joint-friendly options (no jumping).",
    ...(context.injuries || []).filter((i) => INJURY_RULES_EN[i]).map((i) => `Respect this injury: ${INJURY_RULES_EN[i]}`),
  ].filter(Boolean).join(" ");
  const prompt = `Suggest 4 alternative exercises that train the same primary muscle group(s) as "${exerciseName}", each one using a noticeably different machine, equipment, or technique than the original (e.g. swap a barbell version for a machine, cable, or dumbbell version, or a different angle/grip). ${equipment === "gym" ? "Assume access to a full gym with machines and free weights." : "Assume home training with minimal or no equipment (bodyweight, maybe light dumbbells)."} For each, give a realistic sets/reps range of similar difficulty to the original. Prefer common, well-known exercise names.

${ctx ? `\n${ctx}\n` : ""}
Respond with ONLY compact raw JSON, no markdown, no explanation, in this exact shape ("rest" = seconds between sets):
{"alternatives":[{"name":"exercise name","sets":3,"reps":"8-12","rest":90}]}`;
  return callClaude(prompt, 700, undefined, { feature: "training" });
}

function buildTrainerContext(profile, plan, todayLog) {
  const lines = [];
  if (todayLog && profile) {
    const meals = todayLog.meals || [];
    const sum = (k) => meals.reduce((a, m) => a + (Number(m[k]) || 0), 0);
    const eaten = sum("calories"), protein = sum("protein");
    const burned = (todayLog.exercises || []).reduce((a, e) => a + (Number(e.caloriesBurned) || 0), 0);
    const target = profile.calorieTarget || computeTargets(profile).calorieTarget;
    const proteinTarget = profile.proteinTarget || computeTargets(profile).proteinTarget;
    lines.push(`Today so far: eaten ${eaten} kcal and ${protein}g protein, burned ${burned} kcal with exercise. Still left today: about ${Math.round(target - eaten + burned)} kcal and ${Math.max(proteinTarget - protein, 0)}g protein (daily targets ${target} kcal, ${proteinTarget}g protein).`);
    if (meals.length) lines.push(`Meals logged today: ${meals.slice(0, 10).map((m) => `${m.name} (${m.calories} kcal)`).join("; ")}`);
  }
  lines.push(`Goal: ${GOAL_DESC_EN[plan.goal] || plan.goal}`);
  if (plan.experience) lines.push(`Experience level: ${plan.experience}`);
  if (plan.equipment) lines.push(`Trains at: ${plan.equipment === "gym" ? "a gym" : "home"}`);
  if (plan.weekdays && plan.weekdays.length) lines.push(`Training days: ${plan.weekdays.join(", ")}`);
  if (plan.focusAreas && plan.focusAreas.length) lines.push(`Extra focus areas this cycle: ${plan.focusAreas.join(", ")}`);
  const st = plan.settings || {};
  if (st.injuries && st.injuries.length) lines.push(`Injuries / pain to respect: ${st.injuries.join(", ")} — never suggest exercises that stress these areas`);
  if (st.sessionMinutes) lines.push(`Time per workout: about ${st.sessionMinutes} minutes`);
  if (st.block > 1) lines.push(`This is their training block number ${st.block}`);
  const cal = plan.dailyCalorieTarget || plan.mealCalorieTarget;
  const prot = plan.dailyProteinTarget || plan.mealProteinTarget;
  if (cal) lines.push(`Daily calorie target: ~${cal} kcal${prot ? `, protein target: ~${prot}g` : ""}`);
  if (plan.supplement && plan.supplement !== "none") {
    if (prot) lines.push(`Protein still needed from food after the supplement: ~${Math.max(prot - (plan.supplementProtein || 0), 0)}g (the supplement already covers ${plan.supplementProtein || 0}g)`);
    lines.push(`Takes ${plan.supplementServings || 1} serving(s)/day of ${plan.supplement === "whey" ? "whey protein" : "a mass gainer"} (~${plan.supplementProtein || 0}g protein, ~${plan.supplementCalories || 0} kcal)`);
  }
  if (plan.days && plan.days.length) {
    const splitText = plan.days.map((d) => `${d.weekday}: ${d.title} — ${(d.exercises || []).map((e) => `${e.name} (${e.sets}x${e.reps})`).join(", ")}`).join("; ");
    lines.push(`Current weekly split: ${splitText}`);
  }
  if (profile && profile.weight && profile.height && profile.age) {
    lines.push(`Body stats: ${profile.age}yo, ${profile.weight}kg, ${profile.height}cm`);
  }
  return lines.join("\n");
}

const CHAT_LANG_NAMES = {
  en: "English",
  ar: "Arabic",
  ckb: "Kurdish Sorani — write natively in the Sorani script the way a native Kurdish speaker from the Kurdistan Region of Iraq would, not a literal translation from English or Arabic phrasing",
};

async function askTrainer(history, contextText, lang) {
  const langName = CHAT_LANG_NAMES[lang] || "English";
  const systemPrompt = `You are a friendly, knowledgeable personal trainer and nutrition coach inside a fitness app, chatting with your client about their own plan. Here is their current situation:
${contextText}

Respond in ${langName} by default, since that's the language this person has the app set to — unless they write to you in a different language, in which case switch to replying in that language instead. When writing in Kurdish Sorani or Arabic, spell out units as full words in that script (e.g. Kurdish "191 گرام" for grams, not "191g"; Arabic "191 غرام", not "191g") — mixing a Latin abbreviation into the middle of a right-to-left sentence renders as visually broken/reordered text, so always use the native word for the unit instead. Double-check that Kurdish Sorani grammar, word order, and izafe constructions are correct and natural, not a literal word-for-word rendering from English. When writing Kurdish Sorani, use the correct Central Kurdish Unicode letters, not their similar-looking Arabic counterparts: ک (Kurdish keheh) not ك (Arabic kaf), ی (Kurdish/Farsi yeh) not ي (Arabic yeh), ە for a word-final short e (not bare ه), and use the Kurdish-specific letters گ, ڕ, ڵ, ۆ, ڤ, چ, ژ, پ where the word calls for them rather than substituting the nearest Arabic letter.

Answer conversationally and helpfully — about their training plan, specific exercises, form cues, nutrition, motivation, or general fitness questions. Reference their actual plan/numbers above when relevant instead of speaking generically. Keep answers concise — a few sentences to a short paragraph — unless they ask for more detail. When it helps organize a longer answer (like listing a few meal or exercise options), you can use **bold** for key terms/numbers and "- " bullet lines — the app renders these properly, so use them when they genuinely aid clarity, but don't over-format a short conversational reply. If a question needs a real medical diagnosis, injury assessment, or is outside general fitness coaching, say so plainly and suggest seeing a doctor or physiotherapist instead of guessing.`;
  const isOpus = lang === "ckb";
  let response;
  try {
    response = await callAiProxy({
      feature: "chat",
      // Kurdish: Claude Opus 5.5 at medium effort — the extra thinking noticeably improves Sorani grammar and wording.
      model: isOpus ? "claude-opus-5-5" : "claude-haiku-4-5-20251001",
      max_tokens: isOpus ? 4000 : 600,
      ...(isOpus ? { output_config: { effort: "medium" } } : {}),
      system: systemPrompt,
      // The last 20 messages are plenty of context and keep each question cheap.
      messages: history.slice(-20).map((m) => ({ role: m.role, content: m.content })),
    });
  } catch (e) {
    if (e && e.quota) throw e;
    throw new Error(`network: ${e.message || e}`);
  }
  let data;
  try {
    data = await response.json();
  } catch (e) {
    throw new Error(`bad response (HTTP ${response.status})`);
  }
  if (!response.ok) {
    const apiMsg = (data && data.error && data.error.message) || JSON.stringify(data).slice(0, 200);
    throw new Error(`API error (HTTP ${response.status}): ${apiMsg}`);
  }
  const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
  if (!text) throw new Error(`empty response (stop_reason: ${data.stop_reason || "unknown"})`);
  return text.trim();
}

/* ============================== SMALL UI PRIMITIVES ============================== */
function Screen({ children }) {
  return <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 18px 100px" }}>{children}</div>;
}

function Button({ children, onClick, variant = "primary", disabled, full, style, type = "button" }) {
  const base = {
    fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, borderRadius: 12,
    padding: "13px 20px", border: "none", cursor: disabled ? "default" : "pointer",
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    width: full ? "100%" : undefined, opacity: disabled ? 0.55 : 1, transition: "transform .12s ease, background .15s ease",
  };
  const variants = {
    primary: { background: TOKENS.herb, color: TOKENS.cream },
    saffron: { background: TOKENS.saffron, color: TOKENS.herbDeep },
    ghost: { background: "transparent", color: TOKENS.herbDeep, border: `1.5px solid ${TOKENS.line}` },
    subtle: { background: TOKENS.paperRaised, color: TOKENS.ink, border: `1px solid ${TOKENS.line}` },
    danger: { background: "transparent", color: TOKENS.clay, border: `1.5px solid ${TOKENS.clay}55` },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = "scale(0.98)"; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
    >
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: TOKENS.inkSoft, marginBottom: 7 }}>{label}</div>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", boxSizing: "border-box", fontFamily: "var(--font-body)", fontSize: 16,
  padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${TOKENS.line}`,
  background: TOKENS.paperRaised, color: TOKENS.ink, outline: "none",
};

function SegmentGroup({ options, value, onChange, columns = 2 }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 8 }}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            style={{
              textAlign: "start", padding: "12px 13px", borderRadius: 11, cursor: "pointer",
              border: `1.5px solid ${active ? TOKENS.herb : TOKENS.line}`,
              background: active ? TOKENS.herb : TOKENS.paperRaised,
              color: active ? TOKENS.cream : TOKENS.ink,
              fontFamily: "var(--font-body)", transition: "all .15s ease",
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 14 }}>{opt.label}</div>
            {opt.sub && <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>{opt.sub}</div>}
          </button>
        );
      })}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  const t = useT();
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#1B2318cc", zIndex: 50,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: TOKENS.paper, width: "100%", maxWidth: 480, maxHeight: "88vh", overflowY: "auto",
          borderRadius: "20px 20px 0 0", padding: "20px 18px 28px", boxShadow: "0 -10px 40px rgba(0,0,0,.25)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 600, color: TOKENS.herbDeep, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 999, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <X size={16} color={TOKENS.inkSoft} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ============================== ONBOARDING ============================== */
function Onboarding({ existing, onSaved, onCancel }) {
  const t = useT();
  const [form, setForm] = useState(existing ? { ...existing, waist: existing.waist || "" } : {
    gender: "male", age: "", weight: "", height: "", waist: "", activity: "sedentary", goal: "maintain",
  });
  const [err, setErr] = useState(false);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function submit() {
    const age = Number(form.age), weight = Number(form.weight), height = Number(form.height);
    if (!age || !weight || !height || age < 10 || age > 100 || weight < 25 || weight > 300 || height < 100 || height > 250) {
      setErr(true);
      return;
    }
    setErr(false);
    const waist = Number(form.waist);
    // Keep everything else already on the profile (e.g. waist), only replace what the form edits.
    const profile = {
      ...(existing || {}), gender: form.gender, age, weight, height, activity: form.activity, goal: form.goal,
      waist: waist >= 40 && waist <= 250 ? waist : (existing && existing.waist) || null,
    };
    const targets = computeTargets(profile);
    onSaved({ ...profile, ...targets });
  }

  // Live preview + goal warnings once the numbers look real.
  const pAge = Number(form.age), pWeight = Number(form.weight), pHeight = Number(form.height);
  const valid = pAge >= 10 && pAge <= 100 && pWeight >= 25 && pWeight <= 300 && pHeight >= 100 && pHeight <= 250;
  const preview = valid ? computeTargets({ gender: form.gender, age: pAge, weight: pWeight, height: pHeight, activity: form.activity, goal: form.goal }) : null;
  const bmi = valid ? calcBMI(pWeight, pHeight) : null;
  const bmiText = bmi ? bmi.toFixed(1) : "";
  let goalWarn = "";
  if (bmi && bmi < 18.5 && (form.goal === "lose" || form.goal === "recomp")) goalWarn = fill(t.goal_warn_under, { bmi: bmiText });
  else if (bmi && bmi >= 27 && form.goal === "gain") goalWarn = fill(t.goal_warn_gain_high, { bmi: bmiText });
  else if (valid && pAge < 18 && (form.goal === "lose" || form.goal === "recomp")) goalWarn = t.goal_warn_teen;

  return (
    <Screen>
      <div style={{ textAlign: "start", marginBottom: 22, marginTop: 8 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 30, color: TOKENS.herbDeep, margin: "0 0 8px" }}>{t.onb_title}</h1>
        <p style={{ color: TOKENS.inkSoft, fontSize: 15, margin: 0, lineHeight: 1.5 }}>{t.onb_sub}</p>
      </div>

      <Field label={t.onb_gender}>
        <SegmentGroup
          value={form.gender} onChange={(v) => set("gender", v)}
          options={[{ value: "male", label: t.onb_male }, { value: "female", label: t.onb_female }]}
        />
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        <Field label={`${t.onb_age}`}>
          <input style={inputStyle} type="number" inputMode="numeric" placeholder={t.onb_age_unit} value={form.age} onChange={(e) => set("age", e.target.value)} />
        </Field>
        <Field label={`${t.onb_weight}`}>
          <input style={inputStyle} type="number" inputMode="decimal" step="0.1" placeholder={t.onb_weight_unit} value={form.weight} onChange={(e) => set("weight", e.target.value)} />
        </Field>
        <Field label={`${t.onb_height}`}>
          <input style={inputStyle} type="number" inputMode="numeric" placeholder={t.onb_height_unit} value={form.height} onChange={(e) => set("height", e.target.value)} />
        </Field>
      </div>

      <Field label={t.onb_waist}>
        <input style={{ ...inputStyle, maxWidth: 160 }} type="number" inputMode="decimal" placeholder={t.onb_height_unit} value={form.waist || ""} onChange={(e) => set("waist", e.target.value)} />
        <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginTop: 6, lineHeight: 1.45 }}>{t.onb_waist_hint}</div>
      </Field>

      <Field label={t.onb_activity}>
        <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginBottom: 8, marginTop: -6, lineHeight: 1.45 }}>{t.onb_activity_hint}</div>
        <SegmentGroup
          columns={1}
          value={form.activity} onChange={(v) => set("activity", v)}
          options={[
            { value: "sedentary", label: t.act_sedentary, sub: t.act_sedentary_d },
            { value: "light", label: t.act_light, sub: t.act_light_d },
            { value: "moderate", label: t.act_moderate, sub: t.act_moderate_d },
            { value: "active", label: t.act_active, sub: t.act_active_d },
            { value: "very", label: t.act_very, sub: t.act_very_d },
          ]}
        />
      </Field>

      <Field label={t.onb_goal}>
        <SegmentGroup
          columns={1}
          value={form.goal} onChange={(v) => set("goal", v)}
          options={[
            { value: "lose", label: t.goal_lose, sub: t.goal_lose_sub },
            { value: "maintain", label: t.goal_maintain, sub: t.goal_maintain_sub },
            { value: "gain", label: t.goal_gain, sub: t.goal_gain_sub },
            { value: "leanGain", label: t.goal_lean_gain, sub: t.goal_lean_gain_sub },
            { value: "recomp", label: t.goal_recomp, sub: t.goal_recomp_sub },
          ]}
        />
      </Field>

      {goalWarn && (
        <div style={{ background: `${TOKENS.clay}14`, border: `1px solid ${TOKENS.clay}44`, borderRadius: 12, padding: "11px 13px", marginBottom: 12, fontSize: 13, color: TOKENS.ink, lineHeight: 1.5 }}>
          {goalWarn}
        </div>
      )}
      {preview && (
        <div style={{ background: `${TOKENS.herb}12`, border: `1px solid ${TOKENS.herb}33`, borderRadius: 12, padding: "11px 13px", marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: TOKENS.herbDeep }}>
            {fill(t.onb_preview, { kcal: fmtIQD(preview.calorieTarget), p: preview.proteinTarget })}
          </div>
          <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginTop: 3 }}>
            {fill(t.onb_preview_sub, { tdee: fmtIQD(preview.tdee), bmi: bmiText })}
          </div>
        </div>
      )}
      {err && <div style={{ color: TOKENS.clay, fontSize: 13.5, marginBottom: 14 }}>{t.onb_err}</div>}

      <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
        {onCancel && <Button variant="ghost" onClick={onCancel} full>{t.cancel}</Button>}
        <Button variant="saffron" onClick={submit} full>
          {existing ? t.onb_edit_submit : t.onb_submit}
        </Button>
      </div>
    </Screen>
  );
}

/* ============================== TODAY VIEW PIECES ============================== */
function StatChip({ icon, label, value }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>{icon}<span style={{ fontWeight: 700, fontSize: 15, color: TOKENS.ink }}>{value}</span></div>
      <div style={{ fontSize: 11, color: TOKENS.inkSoft }}>{label}</div>
    </div>
  );
}

function CalorieRingCard({ target, consumed, burned }) {
  const t = useT();
  const net = consumed - burned;
  const remaining = target - net;
  const pct = clamp(net / target, 0, 1);
  const size = 148, stroke = 13, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const over = net > target;
  const dash = c * clamp(pct, 0, 1);
  return (
    <div style={{
      background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 16,
      padding: "16px 12px", display: "flex", flexDirection: "column", alignItems: "center", flex: 1,
    }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} stroke={TOKENS.line} strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            stroke={over ? TOKENS.clay : TOKENS.saffron}
            strokeWidth={stroke} fill="none" strokeLinecap="round"
            strokeDasharray={`${dash} ${c}`}
            style={{ transition: "stroke-dasharray .5s ease" }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 27, fontWeight: 600, color: over ? TOKENS.clay : TOKENS.herbDeep, lineHeight: 1 }}>
            {Math.abs(remaining)}
          </div>
          <div style={{ fontSize: 10.5, color: over ? TOKENS.clay : TOKENS.inkSoft, marginTop: 5, fontWeight: 600, textAlign: "center", lineHeight: 1.3 }}>
            {t.unit_kcal}<br />{over ? t.today_over_word : t.today_remaining}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: TOKENS.inkSoft }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: TOKENS.saffron, display: "inline-block" }} />{t.today_consumed} <b style={{ color: TOKENS.ink }}>{consumed}</b>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: TOKENS.inkSoft }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: TOKENS.clay, display: "inline-block" }} />{t.today_burned} <b style={{ color: TOKENS.ink }}>{burned}</b>
        </div>
      </div>
    </div>
  );
}

const MACRO_ICONS = { protein: PersonStanding, carbs: Cookie, fat: Waves };
function MacroMiniCard({ icon: Icon, label, consumed, target, color }) {
  const over = target > 0 && consumed > target;
  const pct = target > 0 ? clamp((consumed / target) * 100, 0, 100) : 0;
  const barColor = over ? TOKENS.clay : color;
  return (
    <div style={{
      background: TOKENS.paperRaised, border: `1px solid ${over ? `${TOKENS.clay}55` : TOKENS.line}`, borderRadius: 14,
      padding: "10px 12px", display: "flex", alignItems: "center", gap: 10,
    }}>
      <div style={{ width: 30, height: 30, borderRadius: 999, background: `${barColor}1f`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={15} color={barColor} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: over ? TOKENS.clay : TOKENS.ink }}>
          {consumed}<span style={{ fontWeight: 500, color: TOKENS.inkSoft }}>g/{target}g</span> <span style={{ fontWeight: 500, color: TOKENS.inkSoft }}>{label}</span>
        </div>
        <div style={{ height: 5, borderRadius: 999, background: TOKENS.line, overflow: "hidden", marginTop: 5 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: 999, transition: "width .4s ease" }} />
        </div>
      </div>
    </div>
  );
}

/* ---- Week strip ---- */
function WeekStrip({ viewedISO, weekOffset, onWeekOffset, onPick, logs, target }) {
  const t = useT();
  const days = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const monthLabel = `${t.months[days[3].getMonth()]} ${days[3].getFullYear()}`;
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <button onClick={() => onWeekOffset(weekOffset - 1)} style={navArrowStyle}>{t.dir === "rtl" ? <ChevronRight size={16} color={TOKENS.inkSoft} /> : <ChevronLeft size={16} color={TOKENS.inkSoft} />}</button>
        <div style={{ fontSize: 13, fontWeight: 700, color: TOKENS.ink }}>{monthLabel}</div>
        <button onClick={() => weekOffset < 0 && onWeekOffset(weekOffset + 1)} style={{ ...navArrowStyle, opacity: weekOffset >= 0 ? 0.3 : 1, cursor: weekOffset >= 0 ? "default" : "pointer" }} disabled={weekOffset >= 0}>
          {t.dir === "rtl" ? <ChevronLeft size={16} color={TOKENS.inkSoft} /> : <ChevronRight size={16} color={TOKENS.inkSoft} />}
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
        {days.map((d, i) => {
          const iso = todayISO(d);
          const isSelected = iso === viewedISO;
          const isToday = iso === todayISO();
          const future = isFutureISO(iso);
          const dayLog = logs[iso];
          const net = dayLog ? (dayLog.meals || []).reduce((s, m) => s + m.calories, 0) - (dayLog.exercises || []).reduce((s, e) => s + e.caloriesBurned, 0) : 0;
          const pct = dayLog && target ? clamp(net / target, 0, 1) : 0;
          const dot = 30, strokeW = 2.5, rr = (dot - strokeW) / 2, cc = 2 * Math.PI * rr;
          return (
            <button
              key={iso} disabled={future} onClick={() => onPick(iso)}
              style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 5, padding: "4px 0",
                background: "none", border: "none", cursor: future ? "default" : "pointer", opacity: future ? 0.35 : 1,
              }}
            >
              <span style={{ fontSize: 10, color: TOKENS.inkSoft, fontWeight: 600 }}>{t.weekdaysShort[i]}</span>
              <div style={{ position: "relative", width: dot, height: dot }}>
                {isSelected ? (
                  <div style={{ width: dot, height: dot, borderRadius: 999, background: TOKENS.herb, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: TOKENS.cream }}>{d.getDate()}</span>
                  </div>
                ) : (
                  <>
                    {dayLog && (
                      <svg width={dot} height={dot} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
                        <circle cx={dot / 2} cy={dot / 2} r={rr} stroke={TOKENS.line} strokeWidth={strokeW} fill="none" />
                        <circle cx={dot / 2} cy={dot / 2} r={rr} stroke={net > target ? TOKENS.clay : TOKENS.saffron} strokeWidth={strokeW} fill="none" strokeLinecap="round" strokeDasharray={`${cc * pct} ${cc}`} />
                      </svg>
                    )}
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: isToday ? 700 : 500, color: isToday ? TOKENS.herbDeep : TOKENS.ink }}>{d.getDate()}</span>
                    </div>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
const navArrowStyle = {
  background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 999,
  width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
};

/* ---- Unified log list ---- */
const MEAL_ICONS = { breakfast: Sunrise, lunch: Sun, dinner: Moon, snack: Cookie };
function LogList({ meals, exercises, locked, onDeleteMeal, onDeleteExercise }) {
  const t = useT();
  const [filter, setFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null);
  useEffect(() => {
    if (!pendingDelete) return undefined;
    const timer = setTimeout(() => setPendingDelete(null), 3000);
    return () => clearTimeout(timer);
  }, [pendingDelete]);
  const mealLabel = { breakfast: t.meal_breakfast, lunch: t.meal_lunch, dinner: t.meal_dinner, snack: t.meal_snack };
  const exLabel = {
    walking: t.ex_walking, running: t.ex_running, cycling: t.ex_cycling, swimming: t.ex_swimming,
    treadmill: t.ex_treadmill, stationaryBike: t.ex_stationaryBike, rowingMachine: t.ex_rowing,
    weightTraining: t.ex_weights, jumpRope: t.ex_jumpRope, hiit: t.ex_hiit, dancing: t.ex_dancing,
  };
  const rows = useMemo(() => {
    const m = meals.map((x) => ({ ...x, kind: "meal", at: x.at || 0 }));
    const e = exercises.map((x) => ({ ...x, kind: "exercise", at: x.at || 0 }));
    return [...m, ...e].sort((a, b) => b.at - a.at);
  }, [meals, exercises]);
  const filtered = rows.filter((r) => filter === "all" || (filter === "meals" && r.kind === "meal") || (filter === "exercise" && r.kind === "exercise"));

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontWeight: 700, fontSize: 15, color: TOKENS.ink }}>{t.log_title}</span>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {[["all", t.log_all], ["meals", t.log_meals], ["exercise", t.log_exercise_tab]].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} style={{
            padding: "6px 13px", borderRadius: 999, border: `1.5px solid ${filter === k ? TOKENS.herb : TOKENS.line}`,
            background: filter === k ? TOKENS.herb : TOKENS.paperRaised, color: filter === k ? TOKENS.cream : TOKENS.inkSoft,
            fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font-body)",
          }}>{l}</button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "26px 10px", color: TOKENS.inkSoft, fontSize: 13.5, background: TOKENS.paperRaised, border: `1px dashed ${TOKENS.line}`, borderRadius: 14 }}>
          {t.log_empty}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {filtered.map((r) => {
            const Icon = r.kind === "meal" ? (MEAL_ICONS[r.type] || UtensilsCrossed) : (EX_ICONS[r.type] || Dumbbell);
            const title = r.kind === "meal" ? r.name : (exLabel[r.type] || r.type);
            const subtitle = r.kind === "meal"
              ? `${mealLabel[r.type] || ""}${r.protein ? ` · ${r.protein}g ${t.macro_protein}` : ""}`
              : `${r.minutes} ${t.ex_minutes}`;
            const confirming = pendingDelete === r.id;
            const value = r.kind === "meal" ? r.calories : -r.caloriesBurned;
            return (
              <div key={r.id} style={{
                display: "flex", alignItems: "center", gap: 11, background: TOKENS.paperRaised,
                border: `1px solid ${TOKENS.line}`, borderRadius: 13, padding: "10px 13px",
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                  background: r.kind === "meal" ? `${TOKENS.herb}1a` : `${TOKENS.clay}16`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon size={16} color={r.kind === "meal" ? TOKENS.herbDeep : TOKENS.clay} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: TOKENS.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
                  <div style={{ fontSize: 11.5, color: TOKENS.inkSoft }}>{subtitle}</div>
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: value < 0 ? TOKENS.clay : TOKENS.ink, flexShrink: 0 }}>
                  {value < 0 ? "" : "+"}{value} {t.unit_kcal}
                </div>
                {!locked && (
                  <button
                    onClick={() => {
                      if (!confirming) { setPendingDelete(r.id); return; }
                      setPendingDelete(null);
                      if (r.kind === "meal") onDeleteMeal(r.id); else onDeleteExercise(r.id);
                    }}
                    title={confirming ? t.log_delete_q : t.log_delete} aria-label={confirming ? t.log_delete_q : t.log_delete}
                    style={{
                      height: 26, minWidth: 26, padding: confirming ? "0 9px" : 0, borderRadius: 999,
                      background: confirming ? TOKENS.clay : "transparent", border: "none", gap: 4,
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
                      color: "#fff", fontSize: 11.5, fontWeight: 700, fontFamily: "var(--font-body)",
                    }}
                  >
                    <Trash2 size={13} color={confirming ? "#fff" : TOKENS.inkSoft} style={{ pointerEvents: "none" }} />
                    {confirming && <span style={{ pointerEvents: "none" }}>{t.log_delete_q}</span>}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================== ADD MEAL MODAL ============================== */
function AddMealModal({ mealType, cache, onClose, onSave, initialName = "", autoParse = false }) {
  const t = useT();
  const [mode, setMode] = useState("text");
  const [type, setType] = useState(mealType);
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [result, setResult] = useState(null);
  const [portions, setPortions] = useState(null);
  const [matchedCache, setMatchedCache] = useState(false);
  const [matchedKurdish, setMatchedKurdish] = useState(false);
  const [photoData, setPhotoData] = useState(null);
  const fileRef = useRef(null);

  const cacheEntries = useMemo(() => Object.values(cache || {}).sort((a, b) => (b.count - a.count) || (b.lastAt - a.lastAt)), [cache]);
  // Only surface something as a "frequent meal" once it's actually been logged 3+ times.
  const frequentEntries = useMemo(() => cacheEntries.filter((e) => e.count >= 3).slice(0, 5), [cacheEntries]);
  const matchingEntries = useMemo(() => {
    if (foldForSearch(name).length < 2) return [];
    return cacheEntries.filter((e) => dishMatchesQuery(e.name, name)).slice(0, 5);
  }, [cacheEntries, name]);
  const kurdishMatches = useMemo(() => {
    if (foldForSearch(name).length < 2) return [];
    return ALL_LOG_DISHES.filter((d) => dishMatchesQuery(d.name, name)).slice(0, 6);
  }, [name]);

  function useCachedEntry(entry) {
    setName(entry.name);
    setPortions(null);
    setResult({ name: entry.name, calories: entry.calories, protein: entry.protein, carbs: entry.carbs, fat: entry.fat });
    setMatchedCache(true);
    setMatchedKurdish(false);
    setErrMsg("");
  }

  function useKurdishDish(entry) {
    setName(entry.name);
    setPortions(null);
    setResult({ name: entry.name, calories: entry.calories, protein: entry.protein, carbs: entry.carbs, fat: entry.fat });
    setMatchedKurdish(true);
    setMatchedCache(false);
    setErrMsg("");
  }

  const mealTypeOptions = [
    { value: "breakfast", label: t.meal_breakfast },
    { value: "lunch", label: t.meal_lunch },
    { value: "dinner", label: t.meal_dinner },
    { value: "snack", label: t.meal_snack },
  ];

  async function handleParsePortions(text = name) {
    if (!text.trim()) return;
    setLoading(true); setErrMsg(""); setResult(null); setPortions(null); setMatchedCache(false); setMatchedKurdish(false);
    try {
      const items = await parseMealPortions(text.trim(), type);
      if (!items.length) throw new Error("no items parsed");
      setPortions(items);
    } catch (e) {
      if (e && e.quota) { onClose(); return; }
      setErrMsg(t.meal_ai_fail);
    } finally { setLoading(false); }
  }

  function updatePortionAmount(index, amount) {
    setPortions((prev) => prev.map((p, i) => (i === index ? { ...p, amount } : p)));
  }

  // Pure calculation from the (possibly edited) portions — no second AI call.
  function handleEstimateFromPortions() {
    const kept = portions.filter((p) => toNum(p.amount) > 0);
    if (!kept.length) return;
    setErrMsg("");
    setResult({ name: describeItems(kept), ...sumNutrition(kept) });
  }

  useEffect(() => {
    if (autoParse && initialName.trim()) handleParsePortions(initialName);
  }, []);

  function handleFile(e) {
    const file = e.target.files && e.target.files[0];
    if (file) processFile(file);
  }

  function processFile(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = await shrinkImage(reader.result);
      const base64 = dataUrl.split(",")[1];
      const mimeType = (String(dataUrl).match(/^data:([^;]+);/) || [])[1] || file.type || "image/jpeg";
      setPhotoData(dataUrl);
      setLoading(true); setErrMsg(""); setResult(null); setPortions(null); setMatchedCache(false); setMatchedKurdish(false);
      try {
        const items = await parsePhotoPortions(base64, mimeType, type);
        if (!items.length) throw new Error("no food found");
        setPortions(items);
      } catch (err) {
        if (err && err.quota) { onClose(); return; }
        setErrMsg(t.meal_ai_fail);
      } finally { setLoading(false); }
    };
    reader.readAsDataURL(file);
  }

  function updateResult(k, v) { setResult((r) => ({ ...r, [k]: v })); setMatchedCache(false); setMatchedKurdish(false); }

  function save() {
    if (!result || !result.name) return;
    onSave({ id: uid(), type, name: result.name, calories: Number(result.calories) || 0, protein: Number(result.protein) || 0, carbs: Number(result.carbs) || 0, fat: Number(result.fat) || 0, at: Date.now() });
  }

  return (
    <Modal title={t.modal_addMeal} onClose={onClose}>
      <Field label={t.meal_type_label}>
        <SegmentGroup value={type} onChange={setType} options={mealTypeOptions} columns={4} />
      </Field>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => { setMode("text"); setPortions(null); setResult(null); setErrMsg(""); }} style={tabBtnStyle(mode === "text")}>
          <TypeIcon size={15} /> {t.tab_text}
        </button>
        <button onClick={() => { setMode("photo"); setPortions(null); setResult(null); setErrMsg(""); }} style={tabBtnStyle(mode === "photo")}>
          <Camera size={15} /> {t.tab_photo}
        </button>
      </div>

      {mode === "text" && (
        <>
          <Field label=" ">
            <input
              style={inputStyle} placeholder={t.meal_name_ph} value={name}
              onChange={(e) => { setName(e.target.value); setPortions(null); setMatchedCache(false); setMatchedKurdish(false); }}
            />
          </Field>

          {!result && !portions && matchingEntries.length > 0 && (
            <CacheChipList label={t.cache_suggestions} entries={matchingEntries} onPick={useCachedEntry} />
          )}
          {!result && !portions && kurdishMatches.length > 0 && (
            <CacheChipList label={t.cache_library} entries={kurdishMatches} onPick={useKurdishDish} />
          )}
          {!result && !portions && name.trim().length < 2 && frequentEntries.length > 0 && (
            <CacheChipList label={t.cache_frequent} entries={frequentEntries} onPick={useCachedEntry} />
          )}

          {!result && !portions && (
            <Button variant="saffron" full onClick={() => handleParsePortions()} disabled={!name.trim() || loading}>
              {loading ? <><Loader2 size={16} className="spin" /> {t.meal_estimating}</> : t.meal_continue}
            </Button>
          )}

        </>
      )}

      {mode === "photo" && (
        <>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handleFile} />
          {!photoData ? (
            <Button variant="saffron" full onClick={() => fileRef.current.click()}>
              <Camera size={16} /> {t.meal_photo_take}
            </Button>
          ) : (
            <div style={{ marginBottom: 12 }}>
              <img src={photoData} alt="" style={{ width: "100%", borderRadius: 12, maxHeight: 200, objectFit: "cover" }} />
              {loading && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, color: TOKENS.inkSoft, fontSize: 13.5 }}>
                  <Loader2 size={15} className="spin" /> {t.meal_photo_analyzing}
                </div>
              )}
              {!loading && (
                <Button variant="ghost" full style={{ marginTop: 10 }} onClick={() => { setPhotoData(null); setResult(null); setPortions(null); }}>
                  {t.meal_photo_retake}
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {!result && portions && (
        <div style={{ marginTop: 4 }}>
          <div style={{ fontSize: 13, color: TOKENS.inkSoft, marginBottom: 10 }}>{t.meal_adjust_portions}</div>
          {portions.map((p, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ flex: 1, minWidth: 0, fontSize: 13.5, color: TOKENS.ink }}>{p.name}</div>
              <input
                type="number" inputMode="decimal" min="0" value={p.amount}
                onChange={(e) => updatePortionAmount(i, e.target.value)}
                style={{ ...inputStyle, width: 66, padding: "8px 6px", marginBottom: 0, textAlign: "center" }}
              />
              <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, width: 38, flexShrink: 0 }}>{p.unit}</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: TOKENS.inkSoft, flexShrink: 0, minWidth: 54, textAlign: "end", whiteSpace: "nowrap" }}>
                {itemNutrition(p).calories} {t.unit_kcal}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0 10px", borderTop: `1px solid ${TOKENS.line}`, fontSize: 13.5, fontWeight: 700, color: TOKENS.herbDeep }}>
            <span>{t.prot_total}</span>
            <span>{sumNutrition(portions).calories} {t.unit_kcal} · {sumNutrition(portions).protein}g {t.macro_protein}</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" style={{ padding: "10px 16px" }} onClick={() => setPortions(null)}>
              {t.cancel}
            </Button>
            <Button variant="saffron" full onClick={handleEstimateFromPortions} disabled={!portions.some((p) => toNum(p.amount) > 0)}>
              <Check size={16} /> {t.meal_estimate}
            </Button>
          </div>
        </div>
      )}

      {errMsg && <div style={{ color: TOKENS.clay, fontSize: 13, margin: "10px 0" }}>{errMsg}</div>}

      {result && (
        <div style={{ marginTop: 14, borderTop: `1px solid ${TOKENS.line}`, paddingTop: 14 }}>
          {matchedCache && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: TOKENS.herbDeep, background: `${TOKENS.herb}1a`, padding: "5px 10px", borderRadius: 999, marginBottom: 10 }}>
              <Check size={13} /> {t.cache_matched}
            </div>
          )}
          {matchedKurdish && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: TOKENS.herbDeep, background: `${TOKENS.herb}1a`, padding: "5px 10px", borderRadius: 999, marginBottom: 10 }}>
              <Check size={13} /> {t.cache_library_matched}
            </div>
          )}
          <div style={{ fontSize: 13, color: TOKENS.inkSoft, marginBottom: 10 }}>{t.meal_result_edit}</div>
          <Field label="">
            <input style={inputStyle} value={result.name} onChange={(e) => updateResult("name", e.target.value)} />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
            <NumField label={t.unit_kcal} value={result.calories} onChange={(v) => updateResult("calories", v)} />
            <NumField label={`${t.macro_protein[0]} g`} value={result.protein} onChange={(v) => updateResult("protein", v)} />
            <NumField label={`${t.macro_carbs[0]} g`} value={result.carbs} onChange={(v) => updateResult("carbs", v)} />
            <NumField label={`${t.macro_fat[0]} g`} value={result.fat} onChange={(v) => updateResult("fat", v)} />
          </div>
          <Button variant="primary" full style={{ marginTop: 16 }} onClick={save}>
            <Check size={16} /> {t.meal_save}
          </Button>
        </div>
      )}
    </Modal>
  );
}

function NumField({ label, value, onChange }) {
  return (
    <div>
      <div style={{ fontSize: 10.5, color: TOKENS.inkSoft, marginBottom: 4, fontWeight: 600 }}>{label}</div>
      <input type="number" style={{ ...inputStyle, padding: "9px 8px", fontSize: 14, textAlign: "center" }} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function CacheChipList({ label, entries, onPick }) {
  const t = useT();
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: TOKENS.inkSoft, marginBottom: 7 }}>{label}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
        {entries.map((e) => (
          <button
            key={e.name}
            type="button"
            onClick={() => onPick(e)}
            title={t.cache_tap}
            style={{
              display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1,
              padding: "8px 12px", borderRadius: 11, border: `1.5px solid ${TOKENS.line}`,
              background: TOKENS.paperRaised, cursor: "pointer", fontFamily: "var(--font-body)", textAlign: "start",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: TOKENS.ink }}>{e.name}</span>
            <span style={{ fontSize: 11, color: TOKENS.inkSoft }}>{e.calories} {t.unit_kcal}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function tabBtnStyle(active) {
  return {
    flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
    padding: "10px 0", borderRadius: 10, border: `1.5px solid ${active ? TOKENS.herb : TOKENS.line}`,
    background: active ? TOKENS.herb : TOKENS.paperRaised, color: active ? TOKENS.cream : TOKENS.ink,
    fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13.5, cursor: "pointer",
  };
}

/* ============================== EXERCISE MODAL ============================== */
const EX_ICONS = {
  walking: Footprints, running: PersonStanding, cycling: Bike, swimming: Waves,
  treadmill: Footprints, stationaryBike: Bike, rowingMachine: Anchor, weightTraining: Dumbbell,
  jumpRope: Zap, hiit: Flame, dancing: Music2,
};
function ExerciseModal({ onClose, onSave, excess, weight }) {
  const t = useT();
  const [context, setContext] = useState("home");
  const [manualType, setManualType] = useState("walking");
  const [manualMin, setManualMin] = useState(20);
  const [entryMode, setEntryMode] = useState("duration");
  const [stepCount, setStepCount] = useState(3000);
  const STEPS_PER_MIN = 100;

  const labelFor = {
    walking: t.ex_walking, running: t.ex_running, cycling: t.ex_cycling, swimming: t.ex_swimming,
    treadmill: t.ex_treadmill, stationaryBike: t.ex_stationaryBike, rowingMachine: t.ex_rowing,
    weightTraining: t.ex_weights, jumpRope: t.ex_jumpRope, hiit: t.ex_hiit, dancing: t.ex_dancing,
  };
  const types = context === "gym" ? GYM_TYPES : HOME_TYPES;

  function pickContext(next) {
    setContext(next);
    const nextTypes = next === "gym" ? GYM_TYPES : HOME_TYPES;
    if (!nextTypes.includes(manualType)) setManualType(nextTypes[0]);
    if (nextTypes[0] !== "walking" && !nextTypes.includes("walking")) setEntryMode("duration");
  }
  function pickManualType(v) {
    setManualType(v);
    if (v !== "walking") setEntryMode("duration");
  }

  const [minErr, setMinErr] = useState(false);
  function logExercise(type, minutes) {
    if (!(minutes >= 1 && minutes <= 600)) { setMinErr(true); return; }
    setMinErr(false);
    const rate = burnRatePerMin(type, weight);
    const burned = Math.round(rate * minutes);
    onSave({ id: uid(), type, minutes: Math.round(minutes), caloriesBurned: burned, at: Date.now() });
  }
  function logManual() {
    if (manualType === "walking" && entryMode === "steps") {
      logExercise("walking", (Number(stepCount) || 0) / STEPS_PER_MIN);
    } else {
      logExercise(manualType, Number(manualMin) || 0);
    }
  }

  return (
    <Modal title={t.ex_title} onClose={onClose}>
      <Field label={t.ex_where}>
        <SegmentGroup
          columns={2} value={context} onChange={pickContext}
          options={[{ value: "home", label: t.ex_tab_home }, { value: "gym", label: t.ex_tab_gym }]}
        />
      </Field>

      {excess > 0 && (
        <>
          <div style={{ fontSize: 13, color: TOKENS.inkSoft, marginBottom: 12 }}>{t.ex_suggested}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
            {types.map((type) => {
              const rate = burnRatePerMin(type, weight);
              const minutes = clamp(Math.round(excess / rate), 5, 90);
              const Icon = EX_ICONS[type] || Dumbbell;
              return (
                <div key={type} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 12, padding: "11px 13px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 999, background: `${TOKENS.herb}1a`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={17} color={TOKENS.herbDeep} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: TOKENS.ink }}>{labelFor[type]}</div>
                      <div style={{ fontSize: 12, color: TOKENS.inkSoft }}>{minutes} {t.ex_minutes} · {t.ex_burns} {Math.round(rate * minutes)} {t.unit_kcal}</div>
                    </div>
                  </div>
                  <Button variant="saffron" onClick={() => logExercise(type, minutes)} style={{ padding: "8px 14px", fontSize: 13 }}>{t.ex_logOneClick}</Button>
                </div>
              );
            })}
          </div>
        </>
      )}
      <div style={{ fontSize: 13, color: TOKENS.inkSoft, marginBottom: 10, borderTop: excess > 0 ? `1px solid ${TOKENS.line}` : "none", paddingTop: excess > 0 ? 16 : 0 }}>{t.ex_manual}</div>
      <Field label={t.ex_type}>
        <SegmentGroup columns={2} value={manualType} onChange={pickManualType} options={types.map((v) => ({ value: v, label: labelFor[v] }))} />
      </Field>
      {manualType === "walking" && (
        <Field label=" ">
          <SegmentGroup
            columns={2} value={entryMode} onChange={setEntryMode}
            options={[{ value: "duration", label: t.ex_by_duration }, { value: "steps", label: t.ex_by_steps }]}
          />
        </Field>
      )}
      {manualType === "walking" && entryMode === "steps" ? (
        <Field label={t.ex_steps_label}>
          <input type="number" inputMode="numeric" style={inputStyle} value={stepCount} onChange={(e) => setStepCount(e.target.value)} />
          <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginTop: 6 }}>
            {t.ex_steps_est.replace("{minutes}", Math.round((Number(stepCount) || 0) / STEPS_PER_MIN)).replace("{kcal}", Math.round(burnRatePerMin("walking", weight) * ((Number(stepCount) || 0) / STEPS_PER_MIN)))}
          </div>
        </Field>
      ) : (
        <Field label={t.ex_duration}>
          <input type="number" inputMode="numeric" min="1" max="600" style={inputStyle} value={manualMin} onChange={(e) => setManualMin(e.target.value)} />
        </Field>
      )}
      {minErr && <div style={{ fontSize: 12.5, color: TOKENS.clay, marginBottom: 10 }}>{t.ex_err_minutes}</div>}
      <Button variant="primary" full onClick={logManual}>
        <Plus size={16} /> {t.ex_add}
      </Button>
    </Modal>
  );
}

/* ============================== DAY SUMMARY MODAL ============================== */
function DaySummaryModal({ onClose, onReopen, target, consumed, burned, mealsCount, exCount }) {
  const t = useT();
  const net = consumed - burned;
  const diff = net - target;
  let msg = t.summary_under;
  if (mealsCount > 0 && net < target * 0.7) msg = t.summary_too_low;
  else if (diff > target * 0.1) msg = t.summary_over;
  else if (Math.abs(diff) > target * 0.03) msg = t.summary_close_call;
  return (
    <Modal title={t.summary_title} onClose={onClose}>
      <div style={{ textAlign: "center", padding: "10px 0 18px" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 40, fontWeight: 600, color: diff > 0 ? TOKENS.clay : TOKENS.herbDeep }}>{net}</div>
        <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, fontWeight: 600, marginBottom: 10 }}>{t.summary_net} · {t.unit_kcal}</div>
        <div style={{ fontSize: 14.5, color: TOKENS.ink }}>{msg}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-around", padding: "14px 0", borderTop: `1px solid ${TOKENS.line}`, borderBottom: `1px solid ${TOKENS.line}` }}>
        <StatChip icon={<UtensilsCrossed size={15} color={TOKENS.herbDeep} />} label={t.summary_meals} value={mealsCount} />
        <StatChip icon={<Activity size={15} color={TOKENS.clay} />} label={t.summary_exercise} value={exCount} />
        <StatChip icon={<Flame size={15} color={TOKENS.saffronDeep} />} label={t.today_target} value={target} />
      </div>
      <Button variant="primary" full style={{ marginTop: 20 }} onClick={onClose}>{t.summary_done}</Button>
      {onReopen && (
        <Button variant="ghost" full style={{ marginTop: 10 }} onClick={onReopen}>
          <Lock size={15} /> {t.summary_reopen}
        </Button>
      )}
    </Modal>
  );
}

/* ============================== LIVE SCAN MODAL ============================== */
const MARKER_COLORS = [TOKENS.saffron, TOKENS.herb, TOKENS.clay, TOKENS.fig, TOKENS.saffronDeep, TOKENS.herbDeep];
function ScanFrameOverlay() {
  const c = "rgba(255,255,255,.85)";
  const corner = { position: "absolute", width: 26, height: 26, border: `2.5px solid ${c}` };
  return (
    <>
      <div style={{ ...corner, top: 14, left: 14, borderRight: "none", borderBottom: "none", borderRadius: "8px 0 0 0" }} />
      <div style={{ ...corner, top: 14, right: 14, borderLeft: "none", borderBottom: "none", borderRadius: "0 8px 0 0" }} />
      <div style={{ ...corner, bottom: 14, left: 14, borderRight: "none", borderTop: "none", borderRadius: "0 0 0 8px" }} />
      <div style={{ ...corner, bottom: 14, right: 14, borderLeft: "none", borderTop: "none", borderRadius: "0 0 8px 0" }} />
    </>
  );
}

// Live scan (no initialFile) is camera-only. Upload passes the chosen gallery
// photo as initialFile and gets the same per-item analysis.
function LiveScanModal({ mealType, onClose, onSaveItems, initialFile = null }) {
  const t = useT();
  const uploadMode = !!initialFile;
  const [phase, setPhase] = useState(uploadMode ? "analyzing" : "camera");
  const [hasLiveCamera, setHasLiveCamera] = useState(false);
  const [cameraFailed, setCameraFailed] = useState(false);
  const [photoData, setPhotoData] = useState(null);
  const [items, setItems] = useState([]);
  const [mealTypeSel, setMealTypeSel] = useState(mealType || "lunch");
  const [errMsg, setErrMsg] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  const mealTypeOptions = [
    { value: "breakfast", label: t.meal_breakfast },
    { value: "lunch", label: t.meal_lunch },
    { value: "dinner", label: t.meal_dinner },
    { value: "snack", label: t.meal_snack },
  ];

  function startStream() {
    const supported = typeof navigator !== "undefined" && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function";
    if (!supported) { setCameraFailed(true); return; }
    let settled = false;
    const timeout = setTimeout(() => { if (!settled) { settled = true; setCameraFailed(true); } }, 4000);
    try {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then((stream) => {
        if (settled) { stream.getTracks().forEach((tr) => tr.stop()); return; }
        settled = true; clearTimeout(timeout);
        streamRef.current = stream;
        setHasLiveCamera(true);
        setCameraFailed(false);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }).catch(() => { if (!settled) { settled = true; clearTimeout(timeout); setCameraFailed(true); } });
    } catch (e) {
      settled = true; clearTimeout(timeout); setCameraFailed(true);
    }
  }

  useEffect(() => {
    if (uploadMode) { readFile(initialFile); return undefined; }
    startStream();
    return () => { if (streamRef.current) streamRef.current.getTracks().forEach((tr) => tr.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopStream() {
    if (streamRef.current) { streamRef.current.getTracks().forEach((tr) => tr.stop()); streamRef.current = null; }
  }

  async function analyze(dataUrl) {
    setPhotoData(dataUrl);
    setPhase("analyzing");
    setErrMsg("");
    try {
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
      const mimeType = match ? match[1] : "image/jpeg";
      const base64 = match ? match[2] : dataUrl.split(",")[1];
      const found = await estimateItemsFromImage(base64, mimeType, uploadMode ? "upload" : "scan");
      const list = found.map((it) => ({
        ...it,
        id: uid(),
        x: clamp(Number(it.x) || 50, 10, 90),
        y: clamp(Number(it.y) || 50, 10, 90),
        emoji: it.emoji || "🍽️",
        included: true,
      }));
      setItems(list);
      if (list.length) { setPhase("result"); } else { setErrMsg(t.scan_fail); setPhase("error"); }
    } catch (e) {
      if (e && e.quota) { onClose(); return; }
      setErrMsg(`${t.scan_fail} (${e.message || e})`);
      setPhase("error");
    }
  }

  function captureFromVideo() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    stopStream();
    analyze(canvas.toDataURL("image/jpeg", 0.85));
  }

  function readFile(file) {
    const reader = new FileReader();
    reader.onload = async () => analyze(await shrinkImage(reader.result));
    reader.readAsDataURL(file);
  }

  function handleFile(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (file) readFile(file);
  }

  function retake() {
    setPhotoData(null); setItems([]); setErrMsg("");
    if (!uploadMode && hasLiveCamera) { setPhase("camera"); startStream(); }
    else if (fileRef.current) { fileRef.current.click(); }
  }

  function toggleItem(id) {
    setItems((list) => list.map((it) => (it.id === id ? { ...it, included: !it.included } : it)));
  }

  function updateItemAmount(id, amount) {
    setItems((list) => list.map((it) => (it.id === id ? { ...it, amount } : it)));
  }

  const selected = items.filter((it) => it.included && toNum(it.amount) > 0);
  const totals = sumNutrition(selected);

  function confirm() {
    if (!selected.length) return;
    onSaveItems(selected.map((it) => ({
      id: uid(), type: mealTypeSel, name: `${it.name} (${portionLabel(it)})`, ...itemNutrition(it), at: Date.now(),
    })));
  }

  return (
    <Modal title={t.scan_title} onClose={() => { stopStream(); onClose(); }}>
      <input
        ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile}
        {...(uploadMode ? {} : { capture: "environment" })}
      />

      {phase === "camera" && (
        <div>
          {!cameraFailed ? (
            <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", background: "#111", aspectRatio: "3 / 4" }}>
              <video ref={videoRef} playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <ScanFrameOverlay />
            </div>
          ) : (
            <div style={{ padding: "34px 10px", textAlign: "center", color: TOKENS.inkSoft, fontSize: 13.5, background: TOKENS.paperRaised, borderRadius: 14, border: `1px dashed ${TOKENS.line}` }}>
              <Camera size={22} color={TOKENS.inkSoft} style={{ marginBottom: 8 }} />
              <div>{t.scan_take}</div>
            </div>
          )}
          <div style={{ marginTop: 12, fontSize: 12.5, color: TOKENS.inkSoft, textAlign: "center" }}>{t.scan_point}</div>
          <Button variant="saffron" full style={{ marginTop: 12 }} onClick={() => (cameraFailed ? fileRef.current.click() : captureFromVideo())}>
            <ScanLine size={16} /> {cameraFailed ? t.scan_take : t.scan_capture}
          </Button>
        </div>
      )}

      {phase === "analyzing" && (
        <div>
          {photoData && (
            <div style={{ borderRadius: 16, overflow: "hidden" }}>
              <img src={photoData} alt="" style={{ width: "100%", display: "block", maxHeight: 340, objectFit: "cover" }} />
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 14, color: TOKENS.inkSoft, fontSize: 13.5 }}>
            <Loader2 size={16} className="spin" /> {t.scan_analyzing}
          </div>
        </div>
      )}

      {phase === "result" && (
        <div>
          <div style={{ position: "relative", borderRadius: 16, overflow: "hidden" }}>
            <img src={photoData} alt="" style={{ width: "100%", display: "block", maxHeight: 300, objectFit: "cover" }} />
            {items.map((it, i) => (
              <button key={it.id} onClick={() => toggleItem(it.id)} title={it.name} style={{
                position: "absolute", left: `${it.x}%`, top: `${it.y}%`, transform: "translate(-50%, -50%)",
                width: 26, height: 26, borderRadius: 999, border: "2px solid #fff", cursor: "pointer",
                background: it.included ? MARKER_COLORS[i % MARKER_COLORS.length] : "rgba(60,60,54,0.55)",
                color: "#fff", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 2px 6px rgba(0,0,0,.35)", opacity: it.included ? 1 : 0.65, transition: "opacity .15s ease",
              }}>
                {i + 1}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 11.5, color: TOKENS.inkSoft, textAlign: "center", margin: "8px 0 12px" }}>{t.scan_tapHint}</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 4 }}>
            {items.map((it, i) => (
              <div key={it.id} style={{
                display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 12,
                background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, opacity: it.included ? 1 : 0.5,
              }}>
                <button onClick={() => toggleItem(it.id)} style={{
                  flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8, background: "none", border: "none",
                  padding: "2px 0", cursor: "pointer", textAlign: "start", fontFamily: "var(--font-body)",
                }}>
                  <span style={{
                    width: 22, height: 22, borderRadius: 999, flexShrink: 0, background: MARKER_COLORS[i % MARKER_COLORS.length],
                    color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>{i + 1}</span>
                  <span style={{ fontSize: 15, flexShrink: 0 }}>{it.emoji}</span>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: TOKENS.ink, textDecoration: it.included ? "none" : "line-through" }}>{it.name}</span>
                </button>
                <input
                  type="number" inputMode="decimal" min="0" value={it.amount} disabled={!it.included}
                  onChange={(e) => updateItemAmount(it.id, e.target.value)}
                  style={{ ...inputStyle, width: 60, padding: "6px 4px", textAlign: "center", flexShrink: 0 }}
                />
                <span style={{ fontSize: 11.5, color: TOKENS.inkSoft, width: 30, flexShrink: 0 }}>{it.unit}</span>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: TOKENS.inkSoft, flexShrink: 0, minWidth: 52, textAlign: "end", whiteSpace: "nowrap" }}>
                  {itemNutrition(it).calories} {t.unit_kcal}
                </span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 14 }}>
            <Field label={t.scan_which_meal}>
              <SegmentGroup value={mealTypeSel} onChange={setMealTypeSel} options={mealTypeOptions} columns={4} />
            </Field>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 4px", borderTop: `1px solid ${TOKENS.line}`, marginBottom: 12 }}>
            <span style={{ fontSize: 13, color: TOKENS.inkSoft, fontWeight: 600 }}>{t.scan_total}</span>
            <span style={{ textAlign: "end" }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: TOKENS.herbDeep }}>{totals.calories} {t.unit_kcal}</span>
              <span style={{ display: "block", fontSize: 11.5, color: TOKENS.inkSoft }}>
                {totals.protein}g {t.macro_protein} · {totals.carbs}g {t.macro_carbs} · {totals.fat}g {t.macro_fat}
              </span>
            </span>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="ghost" onClick={retake}><RotateCcw size={15} /> {uploadMode ? t.meal_photo_retake : t.scan_retake}</Button>
            <Button variant="primary" full onClick={confirm} disabled={!selected.length}>
              <Check size={16} /> {t.scan_add}
            </Button>
          </div>
        </div>
      )}

      {phase === "error" && (
        <div style={{ textAlign: "center", padding: "10px 0" }}>
          <div style={{ color: TOKENS.clay, fontSize: 13.5, marginBottom: 14 }}>{errMsg}</div>
          <Button variant="ghost" full onClick={retake}><RotateCcw size={15} /> {uploadMode ? t.meal_photo_retake : t.scan_retake}</Button>
        </div>
      )}
    </Modal>
  );
}

/* ============================== TODAY VIEW ============================== */
function QuickMealCard({ defaultType, foodCache, onManualAdd, onSmartLog, onLiveScan, onUpload, onLogExercise, canUpload = true, onUploadBlocked, quotaNote, onGoPro }) {
  const t = useT();
  const [type, setType] = useState(defaultType);
  const [name, setName] = useState("");
  const [kcal, setKcal] = useState("");
  const [prot, setProt] = useState("");
  const [est, setEst] = useState(null); // last AI estimate: { text, calories, protein, carbs, fat }
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");
  const [focused, setFocused] = useState(false);
  const fileRef = useRef(null);

  // Typing shows matching meals you logged before and dishes from the built-in library.
  // One tap fills kcal + protein — instant, no AI needed.
  const suggestions = useMemo(() => {
    if (est) return [];
    const mine = Object.values(foodCache || {}).sort((a, b) => (b.count - a.count) || (b.lastAt - a.lastAt));
    if (foldForSearch(name).length < 2) {
      return focused ? mine.filter((e) => e.count >= 2).slice(0, 4).map((e) => ({ ...e, mine: true })) : [];
    }
    const own = mine.filter((e) => dishMatchesQuery(e.name, name)).slice(0, 3).map((e) => ({ ...e, mine: true }));
    const ownKeys = new Set(own.map((e) => normalizeFoodName(e.name)));
    const lib = ALL_LOG_DISHES.filter((d) => dishMatchesQuery(d.name, name) && !ownKeys.has(normalizeFoodName(d.name)));
    return [...own, ...lib].slice(0, 4);
  }, [name, foodCache, est, focused]);
  function pickSuggestion(e) {
    setName(e.name);
    setKcal(String(Math.round(e.calories || 0)));
    setProt(String(Math.round(e.protein || 0)));
    setEst({ text: e.name, calories: e.calories || 0, protein: e.protein || 0, carbs: e.carbs || 0, fat: e.fat || 0 });
    setHint("");
  }
  const types = [
    { value: "breakfast", label: t.meal_breakfast, icon: Sunrise },
    { value: "lunch", label: t.meal_lunch, icon: Sun },
    { value: "dinner", label: t.meal_dinner, icon: Moon },
    { value: "snack", label: t.meal_snack, icon: Cookie },
  ];

  function changeName(v) {
    setName(v);
    setHint("");
    // The numbers belonged to the old text — clear them so they can't be saved by mistake.
    if (est) { setEst(null); setKcal(""); setProt(""); }
  }

  // ✨ fills the kcal and protein boxes right here, no popup.
  async function estimate() {
    const text = name.trim();
    if (!text || busy) return;
    if (!hasMeasurement(text)) { setHint(t.quick_need_amount); return; }
    setHint(""); setBusy(true);
    try {
      const items = await parseMealPortions(text, type);
      if (!items.length) throw new Error("no items");
      const n = sumNutrition(items);
      setEst({ text, ...n });
      setKcal(String(n.calories));
      setProt(String(n.protein));
    } catch (e) {
      if (!(e && e.quota)) setHint(t.quick_fail);
    } finally { setBusy(false); }
  }

  // With a kcal number the meal is added as shown; without one, "+" estimates first.
  function add() {
    const text = name.trim();
    if (!text) return;
    const k = Number(kcal);
    if (!(k > 0)) { estimate(); return; }
    const p = Math.max(Number(prot) || 0, 0);
    // Keep carbs/fat from the estimate, scaled if the kcal was edited.
    const same = est && est.text === text;
    const ratio = same && est.calories ? k / est.calories : 0;
    onManualAdd({
      id: uid(), type, name: text, calories: Math.round(k), protein: Math.round(p),
      carbs: same ? Math.round(est.carbs * ratio) : 0, fat: same ? Math.round(est.fat * ratio) : 0, at: Date.now(),
    });
    setName(""); setKcal(""); setProt(""); setEst(null); setHint("");
  }

  const squareBtn = {
    width: 46, height: 46, flexShrink: 0, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
  };
  const unitTag = {
    position: "absolute", top: "50%", transform: "translateY(-50%)", insetInlineEnd: 10,
    fontSize: 11, color: TOKENS.inkSoft, pointerEvents: "none",
  };
  const dashedBtn = {
    flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "11px 6px",
    background: "transparent", border: `1.5px dashed ${TOKENS.line}`, borderRadius: 12, cursor: "pointer",
    fontFamily: "var(--font-body)", fontSize: 12.5, fontWeight: 600, color: TOKENS.ink,
  };

  return (
    <div style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14, padding: 12, marginBottom: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: 12 }}>
        {types.map((m) => {
          const active = type === m.value;
          return (
            <button key={m.value} onClick={() => setType(m.value)} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "9px 4px", borderRadius: 12, cursor: "pointer",
              fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 700,
              background: active ? `${TOKENS.saffron}1f` : "transparent",
              border: `1.5px solid ${active ? TOKENS.saffron : "transparent"}`,
              color: active ? TOKENS.saffronDeep : TOKENS.inkSoft,
            }}>
              <m.icon size={17} style={{ pointerEvents: "none" }} />
              {m.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
        <input
          style={{ ...inputStyle, flex: 1, minWidth: 0, padding: "11px 12px" }}
          placeholder={t.quick_name_ph} value={name}
          onChange={(e) => changeName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") estimate(); }}
          onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)}
        />
        <button
          title={t.meal_estimate} onClick={estimate} disabled={busy || !name.trim()}
          style={{ ...squareBtn, background: TOKENS.paperRaised, border: `1.5px solid ${TOKENS.line}`, opacity: name.trim() ? 1 : 0.55 }}
        >
          {busy
            ? <Loader2 size={17} color={TOKENS.herb} className="spin" style={{ pointerEvents: "none" }} />
            : <Sparkles size={17} color={TOKENS.herb} style={{ pointerEvents: "none" }} />}
        </button>
      </div>
      {suggestions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 8 }}>
          {suggestions.map((e) => (
            <button
              key={(e.mine ? "m:" : "d:") + e.name} type="button"
              onMouseDown={(ev) => ev.preventDefault()} onClick={() => pickSuggestion(e)}
              style={{
                display: "flex", alignItems: "center", gap: 8, width: "100%", textAlign: "start", cursor: "pointer",
                background: TOKENS.paper, border: `1px solid ${TOKENS.line}`, borderRadius: 10, padding: "8px 10px",
                fontFamily: "var(--font-body)", color: TOKENS.ink,
              }}
            >
              <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.name}</span>
              {e.mine && <span style={{ fontSize: 10.5, fontWeight: 700, color: TOKENS.saffronDeep, flexShrink: 0 }}>{t.sugg_mine}</span>}
              <span style={{ fontSize: 12, color: TOKENS.inkSoft, flexShrink: 0 }}>{Math.round(e.calories || 0)} {t.unit_kcal} · {Math.round(e.protein || 0)}g</span>
            </button>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
          <input
            type="number" inputMode="numeric" placeholder={t.unit_kcal} value={kcal}
            onChange={(e) => setKcal(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") add(); }}
            style={{ ...inputStyle, padding: "11px 8px", textAlign: "center" }}
          />
          {kcal !== "" && <span style={unitTag}>{t.unit_kcal}</span>}
        </div>
        <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
          <input
            type="number" inputMode="numeric" placeholder={t.quick_protein_ph} value={prot}
            onChange={(e) => setProt(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") add(); }}
            style={{ ...inputStyle, padding: "11px 8px", textAlign: "center" }}
          />
          {prot !== "" && <span style={unitTag}>{t.quick_protein_unit}</span>}
        </div>
        <button onClick={add} disabled={!name.trim() || busy} style={{ ...squareBtn, background: TOKENS.herb, border: "none", opacity: name.trim() && !busy ? 1 : 0.55 }}>
          <Plus size={19} color={TOKENS.cream} style={{ pointerEvents: "none" }} />
        </button>
      </div>
      {hint && <div style={{ fontSize: 12, color: TOKENS.clay, lineHeight: 1.5, margin: "-4px 2px 10px" }}>{hint}</div>}

      <div style={{ display: "flex", gap: 6 }}>
        <button style={dashedBtn} onClick={() => onLiveScan(type)}>
          <ScanLine size={15} color={TOKENS.herb} style={{ pointerEvents: "none" }} /> {t.fab_scan}
        </button>
        <button style={dashedBtn} onClick={() => { if (!canUpload) { onUploadBlocked && onUploadBlocked(); return; } if (fileRef.current) fileRef.current.click(); }}>
          <ImageIcon size={15} color={TOKENS.herb} style={{ pointerEvents: "none" }} /> {t.quick_upload}
        </button>
        <button style={dashedBtn} onClick={onLogExercise}>
          <Activity size={15} color={TOKENS.herb} style={{ pointerEvents: "none" }} /> {t.fab_exercise}
        </button>
      </div>
      {quotaNote && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 9, fontSize: 11.5, color: TOKENS.inkSoft }}>
          <span>{quotaNote}</span>
          <button onClick={onGoPro} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 11.5, fontWeight: 700, color: TOKENS.saffronDeep, display: "flex", alignItems: "center", gap: 3 }}>
            <Sparkles size={12} /> {t.quota_go_pro}
          </button>
        </div>
      )}
      <input
        ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
        onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) onUpload(f, type); }}
      />
    </div>
  );
}

function TodayView({ profile, log, foodCache, viewedISO, onChangeDate, logs, onAddMeal, onAddMeals, onAddExercise, onDeleteMeal, onDeleteExercise, onCloseDay, onOpenSummary }) {
  const t = useT();
  const [mealModal, setMealModal] = useState(null);
  const [exModal, setExModal] = useState(false);
  const [scanModal, setScanModal] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
  const planCtx = usePlan();
  const planInfo = planCtx && planCtx.planInfo;
  const scanLeft = photosLeft(planInfo, "scan");
  const uploadLeft = photosLeft(planInfo, "upload");
  const openUpgrade = (r) => planCtx && planCtx.openUpgrade(r);
  const quotaNote = planInfo && !isPaidTier(planInfo.tier) ? fill(t.quota_left, { s: scanLeft, u: uploadLeft }) : "";

  const meals = log.meals || [];
  const exercises = log.exercises || [];
  const consumed = meals.reduce((s, m) => s + m.calories, 0);
  const burned = exercises.reduce((s, e) => s + e.caloriesBurned, 0);
  const net = consumed - burned;
  const excess = net - profile.calorieTarget;
  const protein = meals.reduce((s, m) => s + (m.protein || 0), 0);
  const carbs = meals.reduce((s, m) => s + (m.carbs || 0), 0);
  const fat = meals.reduce((s, m) => s + (m.fat || 0), 0);
  const locked = !!log.closed || viewedISO < todayISO();
  const isToday = viewedISO === todayISO();
  const guessedMealType = (() => {
    const h = new Date().getHours();
    if (h < 11) return "breakfast";
    if (h < 16) return "lunch";
    if (h < 21) return "dinner";
    return "snack";
  })();

  return (
    <Screen>
      <WeekStrip
        viewedISO={viewedISO} weekOffset={weekOffset} onWeekOffset={setWeekOffset}
        onPick={onChangeDate} logs={logs} target={profile.calorieTarget}
      />

      {locked && (
        <div style={{ display: "flex", alignItems: "center", gap: 5, color: TOKENS.herbDeep, fontSize: 12.5, fontWeight: 600, marginBottom: 10 }}>
          <Lock size={13} /> {t.today_closed}
        </div>
      )}

      <div style={{ display: "flex", gap: 10, alignItems: "stretch", marginBottom: 16 }}>
        <CalorieRingCard target={profile.calorieTarget} consumed={consumed} burned={burned} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          <MacroMiniCard icon={MACRO_ICONS.protein} label={t.macro_protein} consumed={protein} target={profile.proteinTarget} color={TOKENS.herb} />
          <MacroMiniCard icon={MACRO_ICONS.carbs} label={t.macro_carbs} consumed={carbs} target={profile.carbsTarget} color={TOKENS.saffron} />
          <MacroMiniCard icon={MACRO_ICONS.fat} label={t.macro_fat} consumed={fat} target={profile.fatTarget} color={TOKENS.fig} />
        </div>
      </div>

      {excess > 0 && !locked && (
        <div style={{ background: `${TOKENS.clay}14`, border: `1px solid ${TOKENS.clay}44`, borderRadius: 14, padding: "13px 15px", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Flame size={16} color={TOKENS.clay} />
            <span style={{ fontWeight: 700, fontSize: 14, color: TOKENS.clay }}>{t.today_over}</span>
          </div>
          <div style={{ fontSize: 13, color: TOKENS.ink, marginBottom: 10, lineHeight: 1.5 }}>{t.today_overBody}</div>
          <Button variant="danger" onClick={() => setExModal(true)}>
            <Activity size={15} /> {t.today_addExercise}
          </Button>
        </div>
      )}

      {!locked && (
        <QuickMealCard
          defaultType={guessedMealType} foodCache={foodCache}
          onManualAdd={onAddMeal}
          onSmartLog={(name, type) => setMealModal({ type, name, autoParse: true })}
          onLiveScan={(type) => (scanLeft > 0 ? setScanModal({ type }) : openUpgrade("scan"))}
          onUpload={(file, type) => setScanModal({ type, file })}
          canUpload={uploadLeft > 0} onUploadBlocked={() => openUpgrade("upload")}
          quotaNote={quotaNote} onGoPro={() => openUpgrade("general")}
          onLogExercise={() => setExModal(true)}
        />
      )}

      <LogList meals={meals} exercises={exercises} locked={locked} onDeleteMeal={onDeleteMeal} onDeleteExercise={onDeleteExercise} />

      {!locked ? (
        <Button variant="primary" full style={{ marginTop: 4 }} onClick={onCloseDay} disabled={meals.length === 0 && exercises.length === 0}>
          <Lock size={15} /> {t.today_closeDay}
        </Button>
      ) : (
        <Button variant="subtle" full style={{ marginTop: 4 }} onClick={onOpenSummary}>
          {t.today_reopen}
        </Button>
      )}

      {mealModal && (
        <AddMealModal
          mealType={mealModal.type} cache={foodCache}
          initialName={mealModal.name || ""} autoParse={!!mealModal.autoParse}
          onClose={() => setMealModal(null)}
          onSave={(m) => { onAddMeal(m); setMealModal(null); }}
        />
      )}
      {exModal && (
        <ExerciseModal
          excess={excess} weight={profile.weight}
          onClose={() => setExModal(false)}
          onSave={(e) => { onAddExercise(e); setExModal(false); }}
        />
      )}
      {scanModal && (
        <LiveScanModal
          mealType={scanModal.type} initialFile={scanModal.file || null}
          onClose={() => setScanModal(false)}
          onSaveItems={(items) => { onAddMeals(items); setScanModal(false); }}
        />
      )}
    </Screen>
  );
}

/* ============================== REPORTS VIEW ============================== */
function WeightCard({ weights, profile, onLogWeight }) {
  const t = useT();
  const planCtx = usePlan();
  const [val, setVal] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  const list = (weights || []).slice(-90);
  const first = list[0], last = list[list.length - 1];
  const current = last ? last.weight : profile && profile.weight;
  const change = list.length > 1 ? Math.round((last.weight - first.weight) * 10) / 10 : null;
  const days = list.length > 1 ? (new Date(last.date) - new Date(first.date)) / 86400000 : 0;
  const perWeek = change !== null && days >= 7 ? Math.round((change / (days / 7)) * 100) / 100 : null;
  let advice = "";
  if (perWeek !== null && profile) {
    const g = profile.goal;
    if ((g === "lose" || g === "recomp") && perWeek < -(last.weight * 0.01)) advice = t.weight_fast_loss;
    else if (g === "lose" && perWeek > 0.1) advice = t.weight_wrong_lose;
    else if ((g === "gain" || g === "leanGain") && perWeek < -0.1) advice = t.weight_wrong_gain;
    else if (g === "leanGain" && perWeek > 0.5) advice = t.weight_fast_gain;
  }
  async function save() {
    const w = Number(val);
    if (!(w >= 25 && w <= 300)) { setErr(t.weight_err); return; }
    setBusy(true); setErr("");
    const ok = await onLogWeight(Math.round(w * 10) / 10);
    setBusy(false);
    if (ok) { setVal(""); setSaved(true); setTimeout(() => setSaved(false), 3000); }
  }
  const chartData = list.map((x) => ({ label: `${Number(x.date.slice(8, 10))}/${Number(x.date.slice(5, 7))}`, weight: x.weight }));
  return (
    <div style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14, padding: "14px 14px 8px", marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: TOKENS.ink }}>{t.weight_title}</div>
        {current ? <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600, color: TOKENS.herbDeep }}>{current} <span style={{ fontSize: 12, color: TOKENS.inkSoft }}>{t.onb_weight_unit}</span></div> : null}
      </div>
      {change !== null && (
        <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, marginTop: 2 }}>
          <span dir="ltr" style={{ fontWeight: 700, color: TOKENS.ink, unicodeBidi: "isolate" }}>{change > 0 ? "+" : ""}{change} {t.onb_weight_unit}</span>
          {" "}{fill(t.weight_since, { date: `${Number(first.date.slice(8, 10))} ${t.months[Number(first.date.slice(5, 7)) - 1]}` })}
          {perWeek !== null && <> · <span dir="ltr" style={{ unicodeBidi: "isolate" }}>{perWeek > 0 ? "+" : ""}{perWeek}</span> {t.weight_per_week}</>}
        </div>
      )}
      {advice && <div style={{ fontSize: 12.5, color: TOKENS.clay, marginTop: 6, lineHeight: 1.5 }}>{advice}</div>}
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input
          type="number" inputMode="decimal" step="0.1" placeholder={t.weight_ph} value={val}
          onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") save(); }}
          style={{ ...inputStyle, flex: 1, minWidth: 0, padding: "10px 12px" }}
        />
        <Button onClick={save} disabled={busy || !val} style={{ padding: "10px 16px", flexShrink: 0 }}>
          {busy ? <Loader2 size={16} className="spin" /> : t.weight_save}
        </Button>
      </div>
      {err && <div style={{ fontSize: 12.5, color: TOKENS.clay, marginTop: 6 }}>{err}</div>}
      {saved && <div style={{ fontSize: 12.5, color: TOKENS.herbDeep, marginTop: 6 }}>{t.weight_saved}</div>}
      {chartData.length >= 2 ? (
        <div style={{ marginTop: 10 }}>
          <ResponsiveContainer width="100%" height={150}>
            <ComposedChart data={chartData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke={TOKENS.line} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: TOKENS.inkSoft }} axisLine={{ stroke: TOKENS.line }} tickLine={false} minTickGap={18} />
              <YAxis domain={[Math.floor(Math.min(...chartData.map((x) => x.weight)) - 1), Math.ceil(Math.max(...chartData.map((x) => x.weight)) + 1)]} tick={{ fontSize: 10.5, fill: TOKENS.inkSoft }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${TOKENS.line}`, fontSize: 12 }} />
              <Line dataKey="weight" name={t.weight_title} stroke={TOKENS.herb} strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginTop: 8, marginBottom: 6, lineHeight: 1.5 }}>{t.weight_hint}</div>
      )}
    </div>
  );
}

function ReportsView({ logs, target, proteinTarget, weights, profile, onLogWeight }) {
  const t = useT();
  const days = useMemo(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const iso = todayISO(d);
      const log = logs[iso];
      const consumed = log ? (log.meals || []).reduce((s, m) => s + m.calories, 0) : null;
      const burned = log ? (log.exercises || []).reduce((s, e) => s + e.caloriesBurned, 0) : 0;
      const net = consumed === null ? null : consumed - burned;
      arr.push({
        label: t.weekdaysShort[(d.getDay() + 6) % 7],
        net, target,
      });
    }
    return arr;
  }, [logs, target]);

  // Last 30 days, only days where food was actually logged (empty days would drag averages to zero).
  const since = (() => { const d = new Date(); d.setDate(d.getDate() - 29); return todayISO(d); })();
  const monthDays = Object.entries(logs).filter(([iso, l]) => iso >= since && iso <= todayISO() && (l.meals || []).length > 0);
  const closedDays = monthDays;
  const avgProtein = monthDays.length
    ? Math.round(monthDays.reduce((s, [, l]) => s + (l.meals || []).reduce((a, m) => a + (m.protein || 0), 0), 0) / monthDays.length)
    : 0;
  const avgCalories = monthDays.length
    ? Math.round(monthDays.reduce((s, [, l]) => s + ((l.meals || []).reduce((a, m) => a + m.calories, 0) - (l.exercises || []).reduce((a, e) => a + e.caloriesBurned, 0)), 0) / monthDays.length)
    : 0;
  const avgAdherence = monthDays.length
    ? Math.round(monthDays.reduce((s, [, l]) => {
        const net = (l.meals || []).reduce((a, m) => a + m.calories, 0) - (l.exercises || []).reduce((a, e) => a + e.caloriesBurned, 0);
        return s + clamp(100 - (Math.abs(net - target) / target) * 100, 0, 100);
      }, 0) / monthDays.length)
    : 0;

  const hasData = closedDays.length > 0;

  return (
    <Screen>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, color: TOKENS.herbDeep, margin: "14px 0 18px" }}>{t.reports_title}</h1>

      <WeightCard weights={weights} profile={profile} onLogWeight={onLogWeight} />

      {!hasData && (
        <div style={{ background: TOKENS.paperRaised, border: `1px dashed ${TOKENS.line}`, borderRadius: 14, padding: 22, textAlign: "center", color: TOKENS.inkSoft, fontSize: 14 }}>
          {t.reports_empty}
        </div>
      )}

      <div style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14, padding: "16px 12px 6px", marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: TOKENS.ink, marginBottom: 10, paddingInlineStart: 4 }}>{t.reports_7d}</div>
        <ResponsiveContainer width="100%" height={180}>
          <ComposedChart data={days} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke={TOKENS.line} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: TOKENS.inkSoft }} axisLine={{ stroke: TOKENS.line }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: TOKENS.inkSoft }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${TOKENS.line}`, fontSize: 12 }} />
            <Bar dataKey="net" name={t.reports_net_bar} fill={TOKENS.saffron} radius={[6, 6, 0, 0]} maxBarSize={26} />
            <Line dataKey="target" name={t.reports_target_line} stroke={TOKENS.herb} strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, color: TOKENS.ink, marginBottom: 10 }}>{t.reports_month}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <StatCard label={t.reports_avg} value={`${avgCalories}`} sub={t.unit_kcal} />
        <StatCard label={t.reports_avg_protein} value={`${avgProtein}g`} sub={proteinTarget ? `/ ${proteinTarget}g` : ""} />
        <StatCard label={t.reports_adherence} value={`${avgAdherence}%`} />
        <StatCard label={t.reports_days} value={`${monthDays.length}`} />
      </div>
    </Screen>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 12, padding: "13px 10px", textAlign: "center" }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: TOKENS.herbDeep }}>{value}</div>
      <div style={{ fontSize: 10.5, color: TOKENS.inkSoft, marginTop: 3 }}>{label}{sub ? ` (${sub})` : ""}</div>
    </div>
  );
}

/* ============================== SETTINGS VIEW ============================== */
const LANGS = [{ code: "en", label: "English" }, { code: "ar", label: "العربية" }, { code: "ckb", label: "کوردیی ناوەندی" }];
function SettingsView({ lang, onLangChange, onEditProfile }) {
  const t = useT();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState(false);
  async function deleteAccount() {
    setDeleting(true); setDeleteErr(false);
    try {
      await billingCall("delete_account");
      try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (e) {}
      await supabase.auth.signOut();
    } catch (e) { setDeleteErr(true); setDeleting(false); }
  }
  return (
    <Screen>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, color: TOKENS.herbDeep, margin: "14px 0 18px" }}>{t.settings_title}</h1>

      <Field label={t.settings_language}>
        <SegmentGroup columns={1} value={lang} onChange={onLangChange} options={LANGS.map((l) => ({ value: l.code, label: l.label }))} />
      </Field>

      <div style={{ marginTop: 8 }}>
        <Button variant="subtle" full onClick={onEditProfile}>
          <Pencil size={15} /> {t.settings_editProfile}
        </Button>
      </div>

      <PlanSettingsCard />

      <div style={{ marginTop: 24, padding: "14px 15px", background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: TOKENS.ink, marginBottom: 6 }}>{t.settings_about}</div>
        <div style={{ fontSize: 13, color: TOKENS.inkSoft, lineHeight: 1.6 }}>{t.settings_about_body}</div>
        <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${TOKENS.line}` }}>{t.settings_credit}</div>
        <div style={{ display: "flex", gap: 14, marginTop: 8, fontSize: 12 }}>
          <a href={`/privacy.html#${lang}`} target="_blank" rel="noopener noreferrer" style={{ color: TOKENS.herbDeep }}>{t.settings_privacy}</a>
          <a href={`/terms.html#${lang}`} target="_blank" rel="noopener noreferrer" style={{ color: TOKENS.herbDeep }}>{t.settings_terms}</a>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <Button variant="subtle" full onClick={() => supabase.auth.signOut()} style={{ color: TOKENS.clay }}>
          <LogOut size={15} /> {t.settings_logout}
        </Button>
      </div>

      <button onClick={() => setConfirmDelete(true)} style={{
        marginTop: 18, width: "100%", background: "none", border: "none", cursor: "pointer",
        color: TOKENS.inkSoft, fontSize: 12.5, textDecoration: "underline", fontFamily: "var(--font-body)",
      }}>{t.settings_delete}</button>

      {confirmDelete && (
        <Modal title={t.settings_delete_title} onClose={() => !deleting && setConfirmDelete(false)}>
          <div style={{ fontSize: 14, color: TOKENS.ink, lineHeight: 1.6, marginBottom: 18 }}>{t.settings_delete_body}</div>
          {deleteErr && <div style={{ fontSize: 12.5, color: TOKENS.clay, marginBottom: 12 }}>{t.save_failed}</div>}
          <Button variant="danger" full onClick={deleteAccount} disabled={deleting}>
            {deleting ? <Loader2 size={16} className="spin" /> : <Trash2 size={15} />} {t.settings_delete_confirm}
          </Button>
          <Button variant="ghost" full style={{ marginTop: 10 }} onClick={() => setConfirmDelete(false)} disabled={deleting}>{t.cancel}</Button>
        </Modal>
      )}
    </Screen>
  );
}

/* ============================== TRAINING ============================== */
function GoalAdvisory({ profile, goal, onSaveWaist }) {
  const t = useT();
  const [waistInput, setWaistInput] = useState("");
  if (goal !== "gain" && goal !== "leanGain") return null;
  const bmi = calcBMI(profile.weight, profile.height);
  if (!bmi || bmi < 25) return null;

  if (profile.waist) {
    const whtr = calcWHtR(profile.waist, profile.height);
    if (whtr < 0.5) {
      return (
        <div style={{ background: `${TOKENS.herb}14`, border: `1px solid ${TOKENS.herb}44`, borderRadius: 12, padding: "11px 13px", fontSize: 12.5, color: TOKENS.ink, lineHeight: 1.5, marginBottom: 16 }}>
          {t.train_whtr_ok}
        </div>
      );
    }
    return (
      <div style={{ background: `${TOKENS.saffron}1f`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 12, padding: "11px 13px", fontSize: 12.5, color: TOKENS.ink, lineHeight: 1.5, marginBottom: 16 }}>
        {t.train_whtr_note.replace("{ratio}", whtr.toFixed(2))}
      </div>
    );
  }

  return (
    <div style={{ background: `${TOKENS.saffron}1f`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 12, padding: "11px 13px", marginBottom: 16 }}>
      <div style={{ fontSize: 12.5, color: TOKENS.ink, lineHeight: 1.5, marginBottom: 9 }}>{t.train_bmi_note.replace("{bmi}", bmi.toFixed(1))}</div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="number" inputMode="numeric" value={waistInput} onChange={(e) => setWaistInput(e.target.value)}
          placeholder={t.train_waist_placeholder}
          style={{ ...inputStyle, padding: "8px 10px", fontSize: 13.5, flex: 1 }}
        />
        <Button
          variant="ghost" style={{ padding: "8px 16px", fontSize: 13 }}
          onClick={() => { const v = Number(waistInput); if (v > 30 && v < 220) onSaveWaist(v); }}
        >
          {t.train_waist_save}
        </Button>
      </div>
    </div>
  );
}

function WeekdayToggle({ value, onChange }) {
  const t = useT();
  function toggle(day) {
    if (value.includes(day)) onChange(value.filter((d) => d !== day));
    else onChange([...value, day]);
  }
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
      {WEEKDAY_KEYS.map((day, i) => {
        const active = value.includes(day);
        return (
          <button key={day} type="button" onClick={() => toggle(day)} style={{
            padding: "10px 0", borderRadius: 10, cursor: "pointer", fontFamily: "var(--font-body)",
            border: `1.5px solid ${active ? TOKENS.herb : TOKENS.line}`,
            background: active ? TOKENS.herb : TOKENS.paperRaised,
            color: active ? TOKENS.cream : TOKENS.ink, fontSize: 11.5, fontWeight: 700,
          }}>
            {t.weekdaysShort[i]}
          </button>
        );
      })}
    </div>
  );
}

function TrainingSetup({ profile, onGenerate, onUpdateWaist, lang, previous = null }) {
  const t = useT();
  // Building the next plan starts from the last plan's choices.
  const pv = previous || {};
  const pvSettings = pv.settings || {};
  const [experience, setExperience] = useState(pv.experience || "beginner");
  const [equipment, setEquipment] = useState(pv.equipment || "home");
  const [weekdays, setWeekdays] = useState(pv.weekdays && pv.weekdays.length ? pv.weekdays : ["monday", "wednesday", "thursday", "saturday", "sunday"]);
  const [focusAreas, setFocusAreas] = useState(pv.focusAreas || []);
  const [injuries, setInjuries] = useState(pvSettings.injuries || []);
  const [sessionMinutes, setSessionMinutes] = useState(pvSettings.sessionMinutes || 60);
  const [supplement, setSupplement] = useState(pv.supplement || "none");
  const [supplementServings, setSupplementServings] = useState(pv.supplementServings || 1);
  const [servingProtein, setServingProtein] = useState(pv.supplementProteinPerServing || SUPPLEMENT_PER_SERVING.whey.protein);
  const [servingCalories, setServingCalories] = useState(pv.supplementCaloriesPerServing || SUPPLEMENT_PER_SERVING.whey.calories);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  function pickSupplement(next) {
    setSupplement(next);
    if (next !== "none" && SUPPLEMENT_PER_SERVING[next]) {
      setServingProtein(SUPPLEMENT_PER_SERVING[next].protein);
      setServingCalories(SUPPLEMENT_PER_SERVING[next].calories);
    }
  }

  function toggleInjury(value) {
    if (value === "none") { setInjuries([]); return; }
    setInjuries((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  function toggleFocusArea(value) {
    if (value === "whole") { setFocusAreas([]); return; }
    setFocusAreas((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  async function submit() {
    if (!weekdays.length) { setError(t.train_err_days); return; }
    setError(""); setGenerating(true);
    try {
      const orderedDays = WEEKDAY_KEYS.filter((d) => weekdays.includes(d));
      const goalTargets = computeTargets(profile);
      const servings = supplement === "none" ? 0 : (Number(supplementServings) || 0);
      const supp = {
        protein: servings * (Number(servingProtein) || 0),
        calories: servings * (Number(servingCalories) || 0),
      };
      const program = await generateTrainingProgram({
        goal: profile.goal, experience, equipment, weekdays: orderedDays, focusAreas, age: profile.age, lang, profile,
        injuries, sessionMinutes: Number(sessionMinutes), previousPlan: previous,
      });
      onGenerate({
        goal: profile.goal, experience, equipment, weekdays: orderedDays, focusAreas, contentLang: lang || "en",
        settings: { injuries, sessionMinutes: Number(sessionMinutes), block: previous ? ((previous.settings || {}).block || 1) + 1 : 1 },
        splitName: program.splitName || "",
        days: (program.days || []).map((d) => ({
          ...d, weekday: (d.weekday || "").toLowerCase().trim(),
          exercises: (d.exercises || []).map((e) => ({ ...e, sets: Number(e.sets) || 3, rest: Number(e.rest) || 0 })),
        })),
        progression: (program.progression || []).map((p) => ({ ...p, week: Number(p.week) })), summary: program.summary || "",
        mealIdeas: [], startDate: todayISO(),
        dailyCalorieTarget: goalTargets.calorieTarget, dailyProteinTarget: goalTargets.proteinTarget,
        supplement, supplementServings: servings,
        supplementProteinPerServing: Number(servingProtein) || 0, supplementCaloriesPerServing: Number(servingCalories) || 0,
        supplementProtein: Math.round(supp.protein), supplementCalories: Math.round(supp.calories),
      });
    } catch (e) {
      if (e && e.quota) return;
      setError(`${t.train_err_generic} (${e.message || e})`);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div>
      <div style={{ marginTop: 8, marginBottom: 20 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, color: TOKENS.herbDeep, margin: "0 0 8px" }}>{t.train_setup_title}</h1>
        <p style={{ color: TOKENS.inkSoft, fontSize: 14, margin: 0, lineHeight: 1.5 }}>{t.train_setup_sub}</p>
      </div>

      <GoalAdvisory profile={profile} goal={profile.goal} onSaveWaist={onUpdateWaist} />

      <Field label={t.train_experience}>
        <SegmentGroup columns={3} value={experience} onChange={setExperience} options={[
          { value: "beginner", label: t.train_exp_beginner },
          { value: "intermediate", label: t.train_exp_intermediate },
          { value: "advanced", label: t.train_exp_advanced },
        ]} />
      </Field>

      <Field label={t.train_equipment}>
        <SegmentGroup value={equipment} onChange={setEquipment} options={[
          { value: "home", label: t.ex_tab_home }, { value: "gym", label: t.ex_tab_gym },
        ]} />
      </Field>

      <Field label={t.train_days}>
        <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginBottom: 8, marginTop: -6 }}>{t.train_days_hint}</div>
        <WeekdayToggle value={weekdays} onChange={setWeekdays} />
      </Field>

      <Field label={t.train_focus}>
        <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginBottom: 8, marginTop: -6 }}>{t.train_focus_hint}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
          {[
            { value: "whole", label: t.train_focus_whole },
            { value: "shoulders", label: t.train_focus_shoulders },
            { value: "arms", label: t.train_focus_arms },
            { value: "chest", label: t.train_focus_chest },
            { value: "back", label: t.train_focus_back },
            { value: "core", label: t.train_focus_core },
            { value: "legs", label: t.train_focus_legs },
          ].map((opt) => {
            const active = opt.value === "whole" ? focusAreas.length === 0 : focusAreas.includes(opt.value);
            return (
              <button key={opt.value} type="button" onClick={() => toggleFocusArea(opt.value)} style={{
                textAlign: "start", padding: "12px 13px", borderRadius: 11, cursor: "pointer",
                border: `1.5px solid ${active ? TOKENS.herb : TOKENS.line}`,
                background: active ? TOKENS.herb : TOKENS.paperRaised,
                color: active ? TOKENS.cream : TOKENS.ink,
                fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14, transition: "all .15s ease",
              }}>
                {opt.label}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label={t.train_injury}>
        <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginBottom: 8, marginTop: -6 }}>{t.train_injury_hint}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
          {["none", "knees", "lowerBack", "shoulders", "wrists", "neck"].map((value) => {
            const active = value === "none" ? injuries.length === 0 : injuries.includes(value);
            return (
              <button key={value} type="button" onClick={() => toggleInjury(value)} style={{
                textAlign: "start", padding: "12px 13px", borderRadius: 11, cursor: "pointer",
                border: `1.5px solid ${active ? TOKENS.herb : TOKENS.line}`,
                background: active ? TOKENS.herb : TOKENS.paperRaised,
                color: active ? TOKENS.cream : TOKENS.ink,
                fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14, transition: "all .15s ease",
              }}>
                {t[`injury_${value}`]}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label={t.train_session}>
        <SegmentGroup columns={4} value={sessionMinutes} onChange={setSessionMinutes} options={[30, 45, 60, 90].map((m) => ({ value: m, label: `${m} ${t.ex_minutes}` }))} />
      </Field>

      <Field label={t.train_supplement}>
        <SegmentGroup columns={3} value={supplement} onChange={pickSupplement} options={[
          { value: "none", label: t.train_supplement_none },
          { value: "whey", label: t.train_supplement_whey },
          { value: "gainer", label: t.train_supplement_gainer },
        ]} />
        {supplement !== "none" && (
          <div style={{ marginTop: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <div>
                <div style={{ fontSize: 11, color: TOKENS.inkSoft, marginBottom: 5, fontWeight: 600 }}>{t.train_supplement_servings}</div>
                <input
                  type="number" inputMode="numeric" min="1" max="6" value={supplementServings}
                  onChange={(e) => setSupplementServings(e.target.value)}
                  style={{ ...inputStyle, padding: "9px 10px", fontSize: 14 }}
                />
              </div>
              <div>
                <div style={{ fontSize: 11, color: TOKENS.inkSoft, marginBottom: 5, fontWeight: 600 }}>{t.train_supplement_protein_label}</div>
                <input
                  type="number" inputMode="numeric" min="0" max="200" value={servingProtein}
                  onChange={(e) => setServingProtein(e.target.value)}
                  style={{ ...inputStyle, padding: "9px 10px", fontSize: 14 }}
                />
              </div>
              <div>
                <div style={{ fontSize: 11, color: TOKENS.inkSoft, marginBottom: 5, fontWeight: 600 }}>{t.train_supplement_calories_label}</div>
                <input
                  type="number" inputMode="numeric" min="0" max="2000" value={servingCalories}
                  onChange={(e) => setServingCalories(e.target.value)}
                  style={{ ...inputStyle, padding: "9px 10px", fontSize: 14 }}
                />
              </div>
            </div>
            <div style={{ fontSize: 11.5, color: TOKENS.inkSoft, marginTop: 8, lineHeight: 1.5 }}>{t.train_supplement_note}</div>
          </div>
        )}
      </Field>

      {error && <div style={{ color: TOKENS.clay, fontSize: 13, marginBottom: 14 }}>{error}</div>}

      <Button variant="saffron" full onClick={submit} disabled={generating} style={{ marginTop: 6 }}>
        {generating ? <><Loader2 size={16} className="spin" /> {t.train_generating}</> : <><Dumbbell size={16} /> {t.train_generate}</>}
      </Button>
    </div>
  );
}

function currentTrainingWeek(startDate) {
  const start = new Date(startDate + "T00:00:00");
  const now = new Date();
  const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return clamp(Math.floor(diffDays / 7) + 1, 1, 5);
}

function SwapExerciseModal({ exerciseName, equipment, context, onClose, onPick }) {
  const t = useT();
  const [alts, setAlts] = useState(null);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await generateExerciseAlternatives({ exerciseName, equipment, context });
        if (cancelled) return;
        const list = (r.alternatives || []).map((a) => ({
          name: a.name || "Exercise", sets: Number(a.sets) || 3, reps: a.reps || "8-12", rest: Number(a.rest) || 0,
        }));
        setAlts(list);
        if (!list.length) setErrMsg(t.train_swap_fail);
      } catch (e) {
        if (e && e.quota) { onClose(); return; }
        if (!cancelled) setErrMsg(`${t.train_swap_fail} (${e.message || e})`);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal title={t.train_swap_title} onClose={onClose}>
      <div style={{ fontSize: 13, color: TOKENS.inkSoft, marginBottom: 14 }}>{t.train_swap_sub} <span style={{ fontWeight: 700, color: TOKENS.ink }}>{exerciseName}</span></div>
      {alts === null && !errMsg && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "20px 0", color: TOKENS.inkSoft, fontSize: 13.5 }}>
          <Loader2 size={16} className="spin" /> {t.train_swap_loading}
        </div>
      )}
      {errMsg && (
        <div style={{ color: TOKENS.clay, fontSize: 13, marginBottom: 10 }}>{errMsg}</div>
      )}
      {alts && alts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {alts.map((a, i) => (
            <button key={i} onClick={() => onPick(a)} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
              background: TOKENS.paperRaised, border: `1.5px solid ${TOKENS.line}`, borderRadius: 12,
              padding: "12px 14px", cursor: "pointer", textAlign: "start", fontFamily: "var(--font-body)",
            }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: TOKENS.ink }}>{a.name}</span>
              <span style={{ fontSize: 12, color: TOKENS.inkSoft, flexShrink: 0 }}>{a.sets} {t.train_sets} × {a.reps} {t.train_reps}</span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}

function ProteinGuide({ profile, plan }) {
  const t = useT();
  const p = proteinMealPlan(profile, plan);
  const rows = [
    { key: "breakfast", label: t.meal_breakfast, icon: Sunrise, grams: p.breakfast },
    { key: "lunch", label: t.meal_lunch, icon: Sun, grams: p.lunch },
    { key: "dinner", label: t.meal_dinner, icon: Moon, grams: p.dinner },
  ];
  if (p.supplement > 0) {
    rows.push({
      key: "supplement",
      label: `${plan.supplement === "gainer" ? t.train_supplement_gainer : t.train_supplement_whey} (${p.servings} × ${p.perServing}g)`,
      icon: Zap, grams: p.supplement,
    });
  }
  const rowStyle = { display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderTop: `1px solid ${TOKENS.line}`, fontSize: 13.5 };

  return (
    <div style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14, padding: "13px 15px", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: TOKENS.ink }}>{t.prot_title}</div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, color: TOKENS.herbDeep }}>{p.total}g</div>
      </div>
      <div style={{ fontSize: 12, color: TOKENS.herbDeep, fontWeight: 600, marginTop: 2 }}>{t.prot_per_kg.replace("{gkg}", p.gPerKg)}</div>
      <div style={{ fontSize: 12, color: TOKENS.inkSoft, lineHeight: 1.5, margin: "4px 0 8px" }}>{t[`prot_why_${profile.goal}`] || ""}</div>
      {p.supplement > 0 && (
        <div style={{ background: `${TOKENS.herb}12`, border: `1px solid ${TOKENS.herb}33`, borderRadius: 12, padding: "10px 12px", margin: "4px 0 10px" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: TOKENS.herbDeep }}>{t.prot_food_title}</span>
            <span dir="ltr" style={{ fontSize: 13, color: TOKENS.inkSoft }}>
              <span style={{ textDecoration: "line-through" }}>{p.total}g</span>
              <span style={{ margin: "0 6px" }}>→</span>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: TOKENS.herbDeep }}>{Math.max(p.total - p.supplement, 0)}g</span>
            </span>
          </div>
          <div style={{ fontSize: 12, color: TOKENS.ink, lineHeight: 1.55, marginTop: 4 }}>
            {fill(p.supplement >= p.total ? t.prot_supp_covers : t.prot_supp_explain, {
              total: p.total, supp: plan.supplement === "gainer" ? t.train_supplement_gainer : t.train_supplement_whey,
              s: p.supplement, servings: p.servings, per: p.perServing, food: Math.max(p.total - p.supplement, 0),
            })}
          </div>
        </div>
      )}
      {rows.map((r) => (
        <div key={r.key} style={rowStyle}>
          <r.icon size={16} color={TOKENS.herb} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, color: TOKENS.ink }}>{r.label}</span>
          <span style={{ fontWeight: 700, color: TOKENS.ink }}>{r.grams}g</span>
        </div>
      ))}
      <div style={{ ...rowStyle, fontWeight: 700 }}>
        <span style={{ flex: 1, color: TOKENS.herbDeep }}>{t.prot_total}</span>
        <span style={{ color: TOKENS.herbDeep }}>{Math.max(p.total, p.supplement)}g</span>
      </div>
    </div>
  );
}

// Which body parts a workout trains, worked out from its (English) exercise
// names, so every plan — old or new — can show "Chest · Shoulders · Triceps".
// Rules are checked in order; the first one that matches an exercise wins.
const MUSCLE_RULES = [
  [/wrist|grip|forearm|chin tuck|neck/, []],
  [/clamshell|side walk|lateral walk|band walk|monster walk|side-lying leg raise|hip abduct/, ["glutes"]],
  [/external rotation|internal rotation|rotator|y-t-w|ytw|scapular|band pull-apart/, ["shoulders"]],
  [/bird ?dog/, ["core"]],
  [/calf|calves/, ["calves"]],
  [/leg curl|hamstring curl|nordic/, ["legs"]],
  [/leg raise|knee raise|plank|crunch|sit-?up|ab wheel|rollout|russian twist|dead ?bug|mountain climber|\babs?\b|core|v-up|oblique|woodchop|pallof|hollow/, ["core"]],
  [/tricep|pushdown|push-down|skull|french press|close-?grip (bench|press)|overhead extension/, ["triceps"]],
  [/hip thrust|glute|kickback|bridge|abduct/, ["glutes"]],
  [/romanian|\brdl\b|stiff/, ["legs", "glutes"]],
  [/deadlift/, ["back", "legs"]],
  [/squat|lunge|leg press|leg extension|step-?up|hack|sissy|wall sit/, ["legs"]],
  [/face pull|rear delt|reverse fly|reverse pec/, ["shoulders", "back"]],
  [/overhead press|shoulder|military|arnold|lateral raise|front raise|upright row|pike push|landmine press|\bohp\b/, ["shoulders"]],
  [/\bdips?\b/, ["chest", "triceps"]],
  [/bench|chest|push-?up|press-?up|\bfly|flye|\bpec|crossover|incline (dumbbell|barbell|machine)? ?press|decline/, ["chest"]],
  [/treadmill|walk|\brun|jog|cycling|bike|elliptical|jump rope|skipping|stair|cardio|rowing machine|row erg|swim|hiit|burpee/, ["cardio"]],
  [/chin-?up/, ["back", "biceps"]],
  [/curl/, ["biceps"]],
  [/pull-?up|pulldown|pull-down|\brows?\b|pullover|shrug|back extension|superman|hyperextension|good morning/, ["back"]],
];
function musclesForDay(exercises) {
  const order = [];
  (exercises || []).forEach((ex) => {
    const name = String((ex && ex.name) || "").toLowerCase();
    const rule = MUSCLE_RULES.find(([re]) => re.test(name));
    if (rule) rule[1].forEach((m) => { if (!order.includes(m)) order.push(m); });
  });
  return order;
}
function MuscleLine({ exercises }) {
  const t = useT();
  const list = musclesForDay(exercises);
  if (!list.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 5 }}>
      {list.map((m) => (
        <span key={m} style={{
          fontSize: 11, fontWeight: 700, color: TOKENS.herbDeep, background: `${TOKENS.herb}14`,
          border: `1px solid ${TOKENS.herb}2e`, borderRadius: 999, padding: "2px 8px",
        }}>{t[`muscle_${m}`] || m}</span>
      ))}
    </div>
  );
}

function TrainingPlanDisplay({ plan, profile, onRegenerate, onUpdatePlan, todayLog, onCompleteWorkout }) {
  const t = useT();
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [swapTarget, setSwapTarget] = useState(null);
  const [loggingWorkout, setLoggingWorkout] = useState(false);
  const [workoutMinutes, setWorkoutMinutes] = useState(45);
  const offDays = plan.offDays || [];
  const today = todayISO();
  const schedule = shiftedSchedule(offDays, today);
  // Resting today already pushes today's workout to tomorrow, so labels move one further.
  const displayShift = schedule.shift + (schedule.restingToday ? 1 : 0);
  const shiftKey = (k) => WEEKDAY_KEYS[(WEEKDAY_KEYS.indexOf(k) + displayShift) % 7];
  // Days off also extend the 4-week plan rather than eating into it.
  const week = currentTrainingWeek(plan.startDate ? addDaysISO(plan.startDate, displayShift) : plan.startDate);
  const done = week > 4;
  const [activeWeek, setActiveWeek] = useState(Math.min(week, 4));
  const exLabel = {
    walking: t.ex_walking, running: t.ex_running, cycling: t.ex_cycling, swimming: t.ex_swimming,
    treadmill: t.ex_treadmill, stationaryBike: t.ex_stationaryBike, rowingMachine: t.ex_rowing,
    weightTraining: t.ex_weights, jumpRope: t.ex_jumpRope, hiit: t.ex_hiit, dancing: t.ex_dancing,
  };
  const weekdayLabel = { monday: t.weekdaysShort[0], tuesday: t.weekdaysShort[1], wednesday: t.weekdaysShort[2], thursday: t.weekdaysShort[3], friday: t.weekdaysShort[4], saturday: t.weekdaysShort[5], sunday: t.weekdaysShort[6] };
  const focusLabel = {
    shoulders: t.train_focus_shoulders, arms: t.train_focus_arms, chest: t.train_focus_chest,
    back: t.train_focus_back, core: t.train_focus_core, legs: t.train_focus_legs,
  };
  const orderedDays = (plan.days || []).filter((d) => WEEKDAY_KEYS.includes(d.weekday))
    .slice().sort((a, b) => WEEKDAY_KEYS.indexOf(shiftKey(a.weekday)) - WEEKDAY_KEYS.indexOf(shiftKey(b.weekday)));
  const progressionNote = (plan.progression || []).find((p) => p.week === activeWeek);

  // Weekday keys below are the plan's original keys; shiftKey() gives the day they now fall on.
  const [selectedWeekday, setSelectedWeekday] = useState(schedule.weekdayKey);
  const todayWorkout = (plan.days || []).find((d) => d.weekday === selectedWeekday);
  const workoutAlreadyLogged = !!(todayWorkout && (todayLog?.exercises || []).some((e) => e.type === todayWorkout.title));
  function confirmCompleteWorkout() {
    const minutes = clamp(Math.round(Number(workoutMinutes) || 45), 5, 240);
    const caloriesBurned = Math.round(burnRatePerMin("weightTraining", (profile && profile.weight) || 75) * minutes);
    onCompleteWorkout({ id: uid(), type: todayWorkout.title, minutes, caloriesBurned, at: Date.now() });
    setLoggingWorkout(false);
  }
  function setRestingToday(resting) {
    const next = resting ? [...offDays.filter((d) => d !== today), today] : offDays.filter((d) => d !== today);
    onUpdatePlan({ ...plan, offDays: next });
    saveOffDays(plan._id, next);
  }
  const isTodaysWorkout = !schedule.restingToday && selectedWeekday === schedule.weekdayKey;

  return (
    <div>
      {orderedDays.length > 1 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 8, overflowX: "auto" }}>
          {orderedDays.map((d) => (
            <button
              key={d.weekday} onClick={() => setSelectedWeekday(d.weekday)}
              style={{
                padding: "6px 11px", borderRadius: 8, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
                border: `1.5px solid ${selectedWeekday === d.weekday ? TOKENS.herb : TOKENS.line}`,
                background: selectedWeekday === d.weekday ? TOKENS.herb : "transparent",
                color: selectedWeekday === d.weekday ? TOKENS.cream : TOKENS.ink,
                cursor: "pointer", fontFamily: "var(--font-body)", flexShrink: 0,
              }}
            >
              {weekdayLabel[shiftKey(d.weekday)]}{!schedule.restingToday && shiftKey(d.weekday) === todayWeekdayKey() ? " •" : ""}
            </button>
          ))}
        </div>
      )}

      {schedule.restingToday && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, background: `${TOKENS.saffron}1f`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 14, padding: "11px 15px", marginBottom: 10 }}>
          <span style={{ fontSize: 13, color: TOKENS.ink, lineHeight: 1.45 }}>{t.train_rest_note}</span>
          <Button variant="ghost" style={{ padding: "7px 14px", fontSize: 12.5, flexShrink: 0 }} onClick={() => setRestingToday(false)}>
            <RotateCcw size={14} /> {t.train_rest_undo}
          </Button>
        </div>
      )}

      {todayWorkout && (
        <div style={{ background: `${TOKENS.herb}14`, border: `1px solid ${TOKENS.herb}44`, borderRadius: 14, padding: "13px 15px", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: workoutAlreadyLogged || loggingWorkout ? 10 : 0 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: TOKENS.herbDeep, textTransform: "uppercase" }}>
                {isTodaysWorkout ? t.train_today_workout : weekdayLabel[shiftKey(selectedWeekday)]}
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: TOKENS.ink, marginTop: 2 }}>{todayWorkout.title}</div>
              <MuscleLine exercises={todayWorkout.exercises} />
            </div>
            {workoutAlreadyLogged ? (
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: TOKENS.herbDeep, flexShrink: 0 }}>
                <Check size={15} /> {t.train_workout_completed}
              </div>
            ) : !loggingWorkout && (
              <Button variant="saffron" style={{ padding: "8px 14px", fontSize: 12.5, flexShrink: 0 }} onClick={() => setLoggingWorkout(true)}>
                {t.train_mark_complete}
              </Button>
            )}
          </div>
          {!workoutAlreadyLogged && loggingWorkout && (
            <div>
              <div style={{ fontSize: 12.5, color: TOKENS.ink, marginBottom: 8 }}>{t.train_workout_duration_label}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="number" inputMode="numeric" value={workoutMinutes} onChange={(e) => setWorkoutMinutes(e.target.value)}
                  style={{ ...inputStyle, padding: "8px 10px", fontSize: 13.5, flex: 1 }}
                />
                <Button variant="ghost" style={{ padding: "8px 16px", fontSize: 13 }} onClick={() => setLoggingWorkout(false)}>{t.cancel}</Button>
                <Button variant="primary" style={{ padding: "8px 16px", fontSize: 13 }} onClick={confirmCompleteWorkout}>{t.ex_logOneClick}</Button>
              </div>
            </div>
          )}
          {isTodaysWorkout && !workoutAlreadyLogged && !loggingWorkout && (
            <button
              onClick={() => setRestingToday(true)}
              style={{ marginTop: 10, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 12.5, fontWeight: 600, color: TOKENS.inkSoft, textDecoration: "underline" }}
            >
              {t.train_rest_today}
            </button>
          )}
        </div>
      )}

      {done && (
        <div style={{ background: `${TOKENS.saffron}22`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 14, padding: "13px 15px", marginBottom: 16 }}>
          <div style={{ fontSize: 13.5, color: TOKENS.herbDeep, fontWeight: 600, marginBottom: 10 }}>{t.train_plan_done}</div>
          <Button variant="saffron" onClick={onRegenerate}><RefreshCw size={15} /> {t.train_regenerate}</Button>
        </div>
      )}

      {plan.summary && (
        <div style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14, padding: "13px 15px", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: TOKENS.herbDeep, marginBottom: 4 }}>{plan.splitName || t.train_your_split}</div>
          <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, lineHeight: 1.5 }}>{plan.summary}</div>
          {plan.focusAreas && plan.focusAreas.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 9 }}>
              {plan.focusAreas.map((f) => (
                <div key={f} style={{ fontSize: 11.5, fontWeight: 700, color: TOKENS.herbDeep, background: `${TOKENS.herb}1a`, padding: "4px 10px", borderRadius: 999 }}>
                  {t.train_focus_badge}: {focusLabel[f] || f}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {[1, 2, 3, 4].map((w) => (
          <button key={w} onClick={() => setActiveWeek(w)} style={{
            flex: 1, padding: "8px 0", borderRadius: 10, cursor: "pointer", fontFamily: "var(--font-body)",
            border: `1.5px solid ${activeWeek === w ? TOKENS.herb : TOKENS.line}`,
            background: activeWeek === w ? TOKENS.herb : TOKENS.paperRaised,
            color: activeWeek === w ? TOKENS.cream : TOKENS.ink, fontSize: 12.5, fontWeight: 700, position: "relative",
          }}>
            {t.train_week} {w}
            {week === w && !done && (
              <span style={{ position: "absolute", top: -3, insetInlineEnd: -3, width: 8, height: 8, borderRadius: 999, background: TOKENS.saffron, border: `1.5px solid ${TOKENS.paper}` }} />
            )}
          </button>
        ))}
      </div>
      {progressionNote && (
        <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, marginBottom: 16, lineHeight: 1.5, paddingInlineStart: 2 }}>
          <span style={{ fontWeight: 700, color: TOKENS.ink }}>{t.train_progression}: </span>{progressionNote.note}
        </div>
      )}

      <div style={{ fontWeight: 700, fontSize: 15, color: TOKENS.ink, marginBottom: 10 }}>{t.train_your_split}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
        {orderedDays.map((d) => (
          <div key={d.weekday} style={{ background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14, padding: "13px 15px" }}>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: TOKENS.saffronDeep, textTransform: "uppercase" }}>{weekdayLabel[shiftKey(d.weekday)]}</span>
                <span style={{ fontWeight: 700, fontSize: 14.5, color: TOKENS.ink }}>{d.title}</span>
              </div>
              <MuscleLine exercises={d.exercises} />
              {d.warmup && (
                <div style={{ fontSize: 11.5, color: TOKENS.inkSoft, marginTop: 6, lineHeight: 1.45 }}>
                  <span style={{ fontWeight: 700, color: TOKENS.saffronDeep }}>{t.train_warmup}:</span> {d.warmup}
                </div>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(d.exercises || []).map((ex, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + " exercise proper form")}`}
                    target="_blank" rel="noopener noreferrer" title={t.train_watch_how}
                    style={{
                      width: 40, height: 40, borderRadius: 10, background: `${TOKENS.herb}14`, flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none",
                    }}
                  >
                    <PlayCircle size={19} color={TOKENS.herbDeep} style={{ pointerEvents: "none" }} />
                  </a>
                  <div style={{ flex: 1, minWidth: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: 13, color: TOKENS.ink }}>{ex.name}</span>
                      {Number(ex.rest) > 0 && (
                        <span style={{ display: "block", fontSize: 11, color: TOKENS.inkSoft, marginTop: 1 }}>
                          {t.train_rest_between} {Number(ex.rest) >= 120 ? `${+(Number(ex.rest) / 60).toFixed(1)} ${t.ex_minutes}` : `${Number(ex.rest)} ${t.unit_sec}`}
                        </span>
                      )}
                    </span>
                    <span style={{ fontSize: 12, color: TOKENS.inkSoft, flexShrink: 0 }}>{ex.sets} {t.train_sets} × {ex.reps} {t.train_reps}</span>
                  </div>
                  <button
                    onClick={() => setSwapTarget({ weekday: d.weekday, index: i, name: ex.name })}
                    title={t.train_swap_action}
                    style={{
                      width: 30, height: 30, borderRadius: 999, background: TOKENS.paper, border: `1px solid ${TOKENS.line}`, flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                    }}
                  >
                    <RefreshCw size={13} color={TOKENS.inkSoft} style={{ pointerEvents: "none" }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {swapTarget && (
        <SwapExerciseModal
          exerciseName={swapTarget.name} equipment={plan.equipment}
          context={{
            experience: plan.experience, goal: plan.goal, injuries: (plan.settings || {}).injuries || [],
            bmi: profile ? calcBMI(profile.weight, profile.height) : null,
          }}
          onClose={() => setSwapTarget(null)}
          onPick={(alt) => {
            const nextDays = (plan.days || []).map((day) => {
              if (day.weekday !== swapTarget.weekday) return day;
              const nextExercises = (day.exercises || []).map((ex, i) => (i === swapTarget.index ? alt : ex));
              return { ...day, exercises: nextExercises };
            });
            onUpdatePlan({ ...plan, days: nextDays });
            setSwapTarget(null);
          }}
        />
      )}

      {profile && <ProteinGuide profile={profile} plan={plan} />}

      <div style={{ fontSize: 11.5, color: TOKENS.inkSoft, textAlign: "center", marginBottom: 14, lineHeight: 1.5 }}>{t.train_safety_note}</div>

      {!done && !confirmRegen && (
        <Button variant="ghost" full onClick={() => setConfirmRegen(true)}><RefreshCw size={15} /> {t.train_regenerate}</Button>
      )}
      {confirmRegen && (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 13, color: TOKENS.ink, marginBottom: 10 }}>{t.train_regenerate_confirm}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="subtle" full onClick={() => setConfirmRegen(false)}>{t.cancel}</Button>
            <Button variant="danger" full onClick={onRegenerate}>{t.train_regenerate}</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function renderChatInline(line, keyPrefix) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-${i}`} style={{ unicodeBidi: "isolate" }}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>;
  });
}
function renderChatText(text) {
  const lines = (text || "").split("\n");
  const elements = [];
  let listBuffer = [];
  function flushList(key) {
    if (listBuffer.length) {
      elements.push(
        <ul key={`ul-${key}`} style={{ margin: "2px 0 6px", paddingInlineStart: 18 }}>
          {listBuffer.map((item, i) => <li key={i} style={{ marginBottom: 2 }}>{renderChatInline(item, `li-${key}-${i}`)}</li>)}
        </ul>
      );
      listBuffer = [];
    }
  }
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      listBuffer.push(trimmed.slice(2));
    } else {
      flushList(i);
      if (trimmed === "") elements.push(<div key={i} style={{ height: 6 }} />);
      else elements.push(<div key={i} style={{ marginBottom: 2 }}>{renderChatInline(trimmed, `p-${i}`)}</div>);
    }
  });
  flushList("end");
  return elements;
}

function TrainerChatModal({ profile, plan, lang, todayLog, onClose }) {
  const t = useT();
  const planCtx = usePlan();
  const planInfo = planCtx && planCtx.planInfo;
  const chatLimit = (planInfo && planInfo.chatLimit) || 5;
  const chatLeft = planInfo ? Math.max(chatLimit - ((planInfo.usage && planInfo.usage.chat) || 0), 0) : null;
  const [limitHit, setLimitHit] = useState(false);
  const outOfQuestions = limitHit || chatLeft === 0;
  const [messages, setMessages] = useState(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await loadTrainerChat();
      if (!cancelled) setMessages(stored && stored.length ? stored : []);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, sending]);

  async function send() {
    const text = input.trim();
    if (!text || sending || outOfQuestions) return;
    setInput(""); setError("");
    const userMsg = { role: "user", content: text, id: uid() };
    const before = messages || [];
    const nextMessages = [...before, userMsg];
    setMessages(nextMessages);
    setSending(true);
    try {
      const contextText = buildTrainerContext(profile, plan, todayLog);
      const reply = await askTrainer(nextMessages.map((m) => ({ role: m.role, content: m.content })), contextText, lang);
      const assistantMsg = { role: "assistant", content: reply, id: uid() };
      setMessages([...nextMessages, assistantMsg]);
      // Saved only once answered, so unanswered questions don't clutter the history.
      insertTrainerMessage(userMsg);
      insertTrainerMessage(assistantMsg);
    } catch (e) {
      if (e && e.chatLimit) { setLimitHit(true); setMessages(before); setInput(text); return; }
      if (e && e.quota) { onClose(); return; }
      setError(`${t.train_chat_error} (${e.message || e})`);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal title={t.train_chat_title} onClose={onClose}>
      <div style={{ fontSize: 11.5, color: TOKENS.inkSoft, marginBottom: 12, lineHeight: 1.4 }}>{t.train_chat_disclaimer}</div>
      <div ref={scrollRef} style={{ maxHeight: "50vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
        {messages === null && (
          <div style={{ textAlign: "center", padding: "20px 0" }}><Loader2 size={16} className="spin" color={TOKENS.inkSoft} /></div>
        )}
        {messages && messages.length === 0 && (
          <div style={{ fontSize: 13, color: TOKENS.inkSoft, textAlign: "center", padding: "16px 10px" }}>{t.train_chat_intro}</div>
        )}
        {messages && messages.map((m) => (
          <div key={m.id} style={{
            alignSelf: m.role === "user" ? "flex-end" : "flex-start",
            maxWidth: "82%", background: m.role === "user" ? TOKENS.herb : TOKENS.paperRaised,
            color: m.role === "user" ? TOKENS.cream : TOKENS.ink,
            border: m.role === "user" ? "none" : `1px solid ${TOKENS.line}`,
            borderRadius: 14, padding: "9px 13px", fontSize: 13.5, lineHeight: 1.5, whiteSpace: "pre-wrap",
          }}>
            {m.role === "user" ? m.content : renderChatText(m.content)}
          </div>
        ))}
        {sending && (
          <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 6, color: TOKENS.inkSoft, fontSize: 12.5 }}>
            <Loader2 size={14} className="spin" /> {t.train_chat_typing}
          </div>
        )}
      </div>
      {error && <div style={{ color: TOKENS.clay, fontSize: 12.5, marginBottom: 8 }}>{error}</div>}
      {outOfQuestions ? (
        <div style={{ background: `${TOKENS.saffron}1c`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 12, padding: "10px 12px", marginBottom: 10, fontSize: 13, color: TOKENS.ink, lineHeight: 1.5 }}>
          {fill(t.chat_limit_reached, { max: chatLimit, t: planInfo && planInfo.resetAt ? timeUntil(t, planInfo.resetAt, Date.now()) : "" })}
        </div>
      ) : chatLeft !== null && (
        <div style={{ fontSize: 11.5, color: TOKENS.inkSoft, marginBottom: 6 }}>{fill(t.chat_left, { n: chatLeft, max: chatLimit })}</div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          disabled={outOfQuestions}
          value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={t.train_chat_placeholder}
          style={{ ...inputStyle, flex: 1, padding: "11px 14px" }}
        />
        <button onClick={send} disabled={sending || !input.trim() || outOfQuestions} style={{
          width: 44, height: 44, borderRadius: 12, background: TOKENS.herb, border: "none", flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", opacity: (sending || !input.trim()) ? 0.5 : 1,
        }}>
          <Send size={18} color={TOKENS.cream} />
        </button>
      </div>
    </Modal>
  );
}

function TrainingView({ profile, plan, onSavePlan, onUpdateWaist, lang, todayLog, onCompleteWorkout }) {
  const t = useT();
  const [regenerating, setRegenerating] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [translating, setTranslating] = useState(false);
  const planCtx = usePlan();
  const planInfo = planCtx && planCtx.planInfo;
  const trainingLocked = !!planInfo && !planInfo.trainingAllowed;
  const onTrial = !!planInfo && planInfo.tier !== "pro_plus" && !trainingLocked;
  const trialDaysLeft = onTrial && planInfo.trialEnds ? Math.max(Math.ceil((new Date(planInfo.trialEnds).getTime() - Date.now()) / 86400000), 0) : null;
  const showSetup = !trainingLocked && (!plan || regenerating);

  useEffect(() => {
    if (!plan || trainingLocked) return;
    const planLang = plan.contentLang || "en";
    if (planLang === lang || translating) return;
    let cancelled = false;
    setTranslating(true);
    (async () => {
      try {
        const translated = await translatePlanText(plan, lang);
        if (cancelled) return;
        onSavePlan({ ...applyTranslatedPlanText(plan, translated), contentLang: lang });
      } catch (e) {
        // translation failed — leave existing content as-is rather than blocking the screen
      } finally {
        if (!cancelled) setTranslating(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan?.contentLang, lang, plan, trainingLocked]);

  if (trainingLocked) {
    return (
      <Screen>
        <TrainingLockedCard onUpgrade={() => planCtx.openUpgrade("trial")} />
      </Screen>
    );
  }

  return (
    <Screen>
      {onTrial && (trialDaysLeft !== null || showSetup) && (
        <button onClick={() => planCtx.openUpgrade("general")} style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, cursor: "pointer",
          background: `${TOKENS.saffron}1c`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 12, padding: "9px 13px", marginBottom: 14,
          fontFamily: "var(--font-body)", fontSize: 12.5, color: TOKENS.ink, textAlign: "start",
        }}>
          <span>{trialDaysLeft !== null ? fill(t.trial_left, { n: trialDaysLeft }) : t.trial_setup_note}</span>
          <span style={{ fontWeight: 700, color: TOKENS.saffronDeep, flexShrink: 0, display: "flex", alignItems: "center", gap: 3 }}>
            <Sparkles size={12} /> {t.plan_proplus}
          </span>
        </button>
      )}
      {showSetup ? (
        <TrainingSetup profile={profile} previous={regenerating ? plan : null} onGenerate={(p) => { onSavePlan(p); setRegenerating(false); }} onUpdateWaist={onUpdateWaist} lang={lang} />
      ) : (
        <>
          {translating && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: `${TOKENS.saffron}22`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 12, padding: "10px 13px", marginBottom: 14, fontSize: 13, color: TOKENS.ink }}>
              <Loader2 size={15} className="spin" /> {t.train_translating}
            </div>
          )}
          {plan && profile && plan.goal && plan.goal !== profile.goal && (
            <div style={{ background: `${TOKENS.clay}14`, border: `1px solid ${TOKENS.clay}44`, borderRadius: 14, padding: "13px 15px", marginBottom: 16 }}>
              <div style={{ fontSize: 13.5, color: TOKENS.ink, lineHeight: 1.5, marginBottom: 10 }}>{t.train_goal_changed}</div>
              <Button variant="saffron" onClick={() => setRegenerating(true)}><RefreshCw size={15} /> {t.train_regenerate}</Button>
            </div>
          )}
          <TrainingPlanDisplay
            plan={plan} profile={profile} onRegenerate={() => setRegenerating(true)} onUpdatePlan={onSavePlan}
            todayLog={todayLog} onCompleteWorkout={onCompleteWorkout}
          />
        </>
      )}

      {!showSetup && (
        <div style={{ position: "fixed", bottom: 78, insetInlineStart: 0, insetInlineEnd: 0, zIndex: 40, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ maxWidth: 480, width: "100%", position: "relative" }}>
            <button onClick={() => setChatOpen(true)} title={t.train_chat_title} style={{
              position: "absolute", bottom: 0, insetInlineEnd: 20,
              width: 54, height: 54, borderRadius: 999, background: TOKENS.saffron, border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(184,134,47,.4)",
              pointerEvents: "auto",
            }}>
              <MessageCircle size={22} color={TOKENS.herbDeep} />
            </button>
          </div>
        </div>
      )}

      {chatOpen && <TrainerChatModal profile={profile} plan={plan} lang={lang} todayLog={todayLog} onClose={() => setChatOpen(false)} />}
    </Screen>
  );
}

/* ============================== PLANS & UPGRADE ============================== */
const FIB_COLOR = "#1E9F86";
const PENDING_PAYMENT_KEY = "yb_pending_payment";
function setPendingPayment(id) { try { if (id) localStorage.setItem(PENDING_PAYMENT_KEY, id); else localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (e) {} }
function getPendingPayment() { try { return localStorage.getItem(PENDING_PAYMENT_KEY); } catch (e) { return null; } }

function timeUntil(t, iso, now) {
  const ms = Math.max(new Date(iso).getTime() - now, 0);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return fill(t.up_hm, { h, m });
}

function PlanOption({ selected, current, onClick, name, price, features }) {
  const t = useT();
  return (
    <button onClick={onClick} style={{
      width: "100%", textAlign: "start", cursor: "pointer", padding: "13px 14px", borderRadius: 14, marginBottom: 10,
      background: selected ? `${TOKENS.herb}10` : TOKENS.paperRaised,
      border: `2px solid ${selected ? TOKENS.herb : TOKENS.line}`, fontFamily: "var(--font-body)", color: TOKENS.ink,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8, pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            width: 18, height: 18, borderRadius: 999, flexShrink: 0, border: `2px solid ${selected ? TOKENS.herb : TOKENS.line}`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {selected && <span style={{ width: 8, height: 8, borderRadius: 999, background: TOKENS.herb }} />}
          </span>
          <span style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: TOKENS.herbDeep }}>{name}</span>
          {current && (
            <span style={{ fontSize: 10.5, fontWeight: 700, color: TOKENS.saffronDeep, background: `${TOKENS.saffron}26`, borderRadius: 999, padding: "2px 8px" }}>{t.up_current}</span>
          )}
        </div>
        <div style={{ textAlign: "end", flexShrink: 0 }}>
          <span style={{ fontSize: 17, fontWeight: 800, color: TOKENS.ink }}>{fmtIQD(price)}</span>
          <span style={{ fontSize: 11, color: TOKENS.inkSoft, marginInlineStart: 4 }}>{t.up_month}</span>
        </div>
      </div>
      {features.map((f) => (
        <div key={f} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: TOKENS.ink, marginTop: 4, pointerEvents: "none" }}>
          <Check size={14} color={TOKENS.herb} style={{ flexShrink: 0 }} /> {f}
        </div>
      ))}
    </button>
  );
}

function UpgradeModal({ reason, onClose }) {
  const t = useT();
  const { planInfo, refreshPlan, lang } = usePlan();
  const currentPaid = planInfo && isPaidTier(planInfo.tier) ? planInfo.tier : null;
  // Pre-select the plan they already have; Pro+ customers never see the cheaper Pro (it would remove training).
  const [tier, setTier] = useState(reason === "trial" ? "pro_plus" : (currentPaid || "pro"));
  const [step, setStep] = useState(reason === "paid" ? "success" : "choose"); // choose | creating | waiting | manual | success | error
  const [payment, setPayment] = useState(null);
  const [copied, setCopied] = useState("");
  const [now, setNow] = useState(Date.now());
  const prices = (planInfo && planInfo.prices) || { pro: 5000, pro_plus: 10000 };
  const amount = prices[tier];

  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i); }, []);

  // While waiting, ask the server every few seconds whether FIB says it's paid.
  useEffect(() => {
    if (step !== "waiting" || !payment) return undefined;
    let stopped = false;
    let timer;
    const tick = async () => {
      try {
        const r = await billingCall("check_payment", { paymentId: payment.paymentId });
        if (stopped) return;
        if (r.status === "PAID") { setPendingPayment(null); await refreshPlan(); setStep("success"); return; }
        if (["DECLINED", "CANCELED", "REFUNDED"].includes(r.status)) { setPendingPayment(null); setStep("error"); return; }
      } catch (e) {}
      if (payment.validUntil && new Date(payment.validUntil).getTime() < Date.now()) { setPendingPayment(null); setStep("error"); return; }
      if (!stopped) timer = setTimeout(tick, 4000);
    };
    timer = setTimeout(tick, 4000);
    return () => { stopped = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, payment]);

  async function pay() {
    setStep("creating");
    try {
      const p = await billingCall("create_payment", { tier, returnUrl: window.location.origin });
      setPayment(p);
      setPendingPayment(p.paymentId);
      setStep("waiting");
      if (p.personalAppLink && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) window.location.href = p.personalAppLink;
    } catch (e) {
      // FIB online payments not set up (or unavailable): pay by hand to the personal FIB code.
      setStep("manual");
    }
  }

  function copy(text) {
    try { navigator.clipboard.writeText(text); } catch (e) {}
    setCopied(text);
    setTimeout(() => setCopied(""), 1800);
  }

  const reasonText = reason === "scan" ? t.up_reason_scan : reason === "upload" ? t.up_reason_upload : reason === "trial" ? t.up_reason_trial : "";
  const showWait = (reason === "scan" || reason === "upload") && planInfo && planInfo.resetAt;
  const name = tier === "pro_plus" ? t.plan_proplus : t.plan_pro;
  const paidUntil = planInfo && planInfo.paidUntil;

  const fibButton = (label, onClick, disabled) => (
    <button onClick={onClick} disabled={disabled} style={{
      width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 16px",
      background: FIB_COLOR, color: "#fff", border: "none", borderRadius: 12, cursor: disabled ? "default" : "pointer",
      fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 700, opacity: disabled ? 0.7 : 1,
    }}>{label}</button>
  );
  const codeBox = (code) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: TOKENS.paperRaised, border: `1.5px dashed ${TOKENS.line}`, borderRadius: 12, padding: "10px 12px", marginBottom: 12 }}>
      <span dir="ltr" style={{ flex: 1, fontSize: 19, fontWeight: 800, letterSpacing: 1.5, color: TOKENS.ink, textAlign: "center" }}>{code}</span>
      <button onClick={() => copy(code)} style={{
        flexShrink: 0, border: `1px solid ${TOKENS.line}`, background: TOKENS.paper, borderRadius: 9, padding: "7px 11px", cursor: "pointer",
        fontFamily: "var(--font-body)", fontSize: 12.5, fontWeight: 700, color: TOKENS.herbDeep,
      }}>{copied === code ? t.up_copied : t.up_copy}</button>
    </div>
  );

  return (
    <Modal title={t.up_title} onClose={onClose}>
      {step === "success" ? (
        <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
          <div style={{ width: 58, height: 58, borderRadius: 999, background: `${TOKENS.herb}1f`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
            <Check size={30} color={TOKENS.herb} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: TOKENS.ink, lineHeight: 1.6, marginBottom: 18 }}>
            {fill(t.up_success, { plan: tierLabel(t, planInfo ? planInfo.tier : tier), date: paidUntil ? fmtDate(paidUntil, lang) : "" })}
          </div>
          <Button full onClick={onClose}>{t.up_done}</Button>
        </div>
      ) : step === "waiting" && payment ? (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13.5, color: TOKENS.ink, lineHeight: 1.5, marginBottom: 14 }}>
            <Loader2 size={18} className="spin" color={FIB_COLOR} style={{ flexShrink: 0 }} /> {t.up_waiting}
          </div>
          {payment.personalAppLink && (
            <a href={payment.personalAppLink} style={{ textDecoration: "none", display: "block", marginBottom: 14 }}>
              {fibButton(t.up_open_fib)}
            </a>
          )}
          {payment.readableCode && (<>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: TOKENS.inkSoft, marginBottom: 6 }}>{t.up_code}</div>
            {codeBox(payment.readableCode)}
          </>)}
          {payment.qrCode && (
            <div style={{ textAlign: "center" }}>
              <img src={payment.qrCode} alt="FIB QR" style={{ width: 180, height: 180, borderRadius: 12, background: "#fff", padding: 6 }} />
              <div style={{ fontSize: 12, color: TOKENS.inkSoft, marginTop: 6 }}>{t.up_other_phone}</div>
            </div>
          )}
        </div>
      ) : step === "manual" ? (
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: TOKENS.herbDeep, marginBottom: 6 }}>
            {fill(t.up_manual_title, { amount: fmtIQD(amount) })} · {name}
          </div>
          <div style={{ fontSize: 13, color: TOKENS.inkSoft, lineHeight: 1.55, marginBottom: 10 }}>{t.up_manual_body}</div>
          {codeBox(FIB_MANUAL_CODE)}
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <img src="/fib-qr.png" alt="FIB QR" style={{ width: 170, height: 170, borderRadius: 12 }} />
          </div>
          <div style={{ fontSize: 13, color: TOKENS.ink, lineHeight: 1.55, marginBottom: 12 }}>{t.up_manual_after}</div>
          {WHATSAPP_NUMBER && (
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`YourBite ${name} — ${fmtIQD(amount)} IQD — ${(planInfo && planInfo.email) || ""}`)}`}
              target="_blank" rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px 16px", borderRadius: 12,
                background: "#25D366", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 14.5,
              }}
            >
              <MessageCircle size={17} color="#fff" /> {t.up_whatsapp}
            </a>
          )}
        </div>
      ) : (
        <div>
          {reasonText && (
            <div style={{ background: `${TOKENS.saffron}1c`, border: `1px solid ${TOKENS.saffron}55`, borderRadius: 12, padding: "11px 13px", marginBottom: 14 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: TOKENS.ink }}>{reasonText}</div>
              {showWait && <div style={{ fontSize: 12.5, color: TOKENS.inkSoft, marginTop: 3 }}>{fill(t.up_wait, { t: timeUntil(t, planInfo.resetAt, now) })}</div>}
            </div>
          )}
          {step === "error" && (
            <div style={{ fontSize: 13, color: TOKENS.clay, marginBottom: 12 }}>{t.up_declined}</div>
          )}
          {currentPaid !== "pro_plus" && (
            <PlanOption
              selected={tier === "pro"} current={planInfo && planInfo.tier === "pro"} onClick={() => setTier("pro")}
              name={t.plan_pro} price={prices.pro} features={[t.up_pro_f1, t.up_pro_f2, t.up_pro_f3]}
            />
          )}
          <PlanOption
            selected={tier === "pro_plus"} current={planInfo && planInfo.tier === "pro_plus"} onClick={() => setTier("pro_plus")}
            name={t.plan_proplus} price={prices.pro_plus} features={[t.up_plus_f1, t.up_plus_f2, t.up_plus_f3]}
          />
          <div style={{ marginTop: 6 }}>
            {fibButton(
              step === "creating" ? <Loader2 size={18} className="spin" /> : fill(t.up_pay_fib, { amount: fmtIQD(amount) }),
              pay, step === "creating",
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

function AdminPlanPanel() {
  const t = useT();
  const { lang } = usePlan();
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState("pro");
  const [days, setDays] = useState("30");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function activate() {
    if (!email.trim()) return;
    setBusy(true); setMsg(null);
    try {
      const r = await billingCall("admin_activate", { email: email.trim(), tier, days: Number(days) || 30 });
      const p = r.plan || {};
      setMsg({ ok: true, text: fill(t.admin_ok, { email: email.trim(), plan: tierLabel(t, p.tier), until: p.paidUntil ? ` · ${fmtDate(p.paidUntil, lang)}` : "" }) });
    } catch (e) {
      setMsg({ ok: false, text: e.code === "user_not_found" ? t.admin_not_found : `${t.up_err} (${e.message})` });
    } finally { setBusy(false); }
  }

  return (
    <div style={{ marginTop: 16, padding: "14px 15px", background: TOKENS.paperRaised, border: `1px dashed ${TOKENS.saffron}`, borderRadius: 14 }}>
      <div style={{ fontWeight: 700, fontSize: 14, color: TOKENS.ink, marginBottom: 10 }}>{t.admin_title}</div>
      <input
        type="email" dir="ltr" placeholder={t.admin_email} value={email} onChange={(e) => setEmail(e.target.value)}
        style={{ ...inputStyle, marginBottom: 8 }}
      />
      <div style={{ marginBottom: 8 }}>
        <SegmentGroup columns={3} value={tier} onChange={setTier} options={[
          { value: "pro", label: t.plan_pro }, { value: "pro_plus", label: t.plan_proplus }, { value: "free", label: t.plan_free },
        ]} />
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          type="number" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} disabled={tier === "free"}
          style={{ ...inputStyle, width: 90, textAlign: "center" }}
        />
        <span style={{ fontSize: 13, color: TOKENS.inkSoft }}>{t.admin_days}</span>
        <Button onClick={activate} disabled={busy || !email.trim()} style={{ marginInlineStart: "auto" }}>
          {busy ? <Loader2 size={16} className="spin" /> : t.admin_activate}
        </Button>
      </div>
      {msg && <div style={{ fontSize: 12.5, marginTop: 10, color: msg.ok ? TOKENS.herbDeep : TOKENS.clay }}>{msg.text}</div>}
      <AdminSubscribersList refreshKey={msg} />
    </div>
  );
}

// Admin: who is on Pro / Pro+ right now, how long they have left, and a way to remove it.
function AdminSubscribersList({ refreshKey }) {
  const t = useT();
  const { lang } = usePlan();
  const [users, setUsers] = useState(null);
  const [err, setErr] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const load = useCallback(async () => {
    setErr(null);
    try { const r = await billingCall("admin_list"); setUsers(r.users || []); }
    catch (e) { setErr(`${t.up_err} (${e.message})`); }
  }, [t]);
  useEffect(() => { load(); }, [load, refreshKey]);

  async function remove(u) {
    if (confirmId !== u.userId) { setConfirmId(u.userId); return; }
    setRemovingId(u.userId);
    try { await billingCall("admin_remove", { userId: u.userId }); setConfirmId(null); await load(); }
    catch (e) { setErr(`${t.up_err} (${e.message})`); }
    finally { setRemovingId(null); }
  }

  const daysLeft = (iso) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));

  return (
    <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${TOKENS.line}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 13.5, color: TOKENS.ink }}>
          {t.admin_subs_title}{users ? ` (${users.length})` : ""}
        </div>
        <button onClick={load} style={{ background: "none", border: "none", cursor: "pointer", color: TOKENS.herbDeep, fontSize: 12.5, fontWeight: 700, fontFamily: "var(--font-body)" }}>
          {t.admin_subs_refresh}
        </button>
      </div>
      {err && <div style={{ fontSize: 12.5, color: TOKENS.clay, marginBottom: 6 }}>{err}</div>}
      {!users && !err && <Loader2 size={16} className="spin" color={TOKENS.inkSoft} />}
      {users && users.length === 0 && <div style={{ fontSize: 12.5, color: TOKENS.inkSoft }}>{t.admin_subs_empty}</div>}
      {users && users.map((u) => {
        const left = daysLeft(u.paidUntil);
        const confirming = confirmId === u.userId;
        return (
          <div key={u.userId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: `1px solid ${TOKENS.line}` }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div dir="ltr" style={{ fontSize: 13, fontWeight: 600, color: TOKENS.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "start" }}>{u.email}</div>
              <div style={{ fontSize: 11.5, color: left <= 3 ? TOKENS.clay : TOKENS.inkSoft, marginTop: 2 }}>
                <span style={{ fontWeight: 800, color: TOKENS.herbDeep }}>{tierLabel(t, u.tier)}</span>
                {" · "}{fill(t.admin_subs_left, { n: left })}{" · "}{fmtDate(u.paidUntil, lang)}
              </div>
            </div>
            <button onClick={() => remove(u)} disabled={removingId === u.userId} style={{
              flexShrink: 0, padding: "6px 10px", borderRadius: 10, cursor: "pointer",
              border: `1.5px solid ${TOKENS.clay}`, background: confirming ? TOKENS.clay : "transparent",
              color: confirming ? TOKENS.cream : TOKENS.clay, fontSize: 12, fontWeight: 700, fontFamily: "var(--font-body)",
            }}>
              {removingId === u.userId ? <Loader2 size={13} className="spin" /> : confirming ? t.admin_subs_confirm : t.admin_subs_remove}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function PlanSettingsCard() {
  const t = useT();
  const plan = usePlan();
  if (!plan || !plan.planInfo) return null;
  const { planInfo, openUpgrade, lang } = plan;
  const paid = isPaidTier(planInfo.tier);
  return (
    <>
      <div style={{ marginTop: 16, padding: "14px 15px", background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: TOKENS.ink }}>{t.plan_title}</div>
          <span style={{
            fontSize: 12, fontWeight: 800, borderRadius: 999, padding: "3px 10px",
            background: paid ? TOKENS.herb : `${TOKENS.ink}12`, color: paid ? TOKENS.cream : TOKENS.inkSoft,
          }}>{tierLabel(t, planInfo.tier)}</span>
        </div>
        <div style={{ fontSize: 13, color: TOKENS.inkSoft, lineHeight: 1.6, marginBottom: 12 }}>
          {paid ? fill(t.plan_active_until, { date: fmtDate(planInfo.paidUntil, lang) }) : t.plan_free_desc}
        </div>
        <button onClick={() => openUpgrade("general")} style={{
          width: "100%", padding: "12px 14px", borderRadius: 12, border: "none", cursor: "pointer",
          background: paid ? TOKENS.paper : TOKENS.saffron, color: TOKENS.herbDeep,
          outline: paid ? `1.5px solid ${TOKENS.line}` : "none",
          fontFamily: "var(--font-body)", fontSize: 14.5, fontWeight: 700,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
        }}>
          <Sparkles size={16} /> {paid ? t.plan_extend : t.plan_upgrade}
        </button>
      </div>
      {planInfo.isAdmin && <AdminPlanPanel />}
    </>
  );
}

function TrainingLockedCard({ onUpgrade }) {
  const t = useT();
  return (
    <div style={{ textAlign: "center", background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 18, padding: "26px 20px", marginTop: 10 }}>
      <div style={{ width: 56, height: 56, borderRadius: 999, background: `${TOKENS.saffron}26`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
        <Lock size={24} color={TOKENS.saffronDeep} />
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: TOKENS.herbDeep, marginBottom: 8 }}>{t.trial_locked_title}</div>
      <div style={{ fontSize: 13.5, color: TOKENS.inkSoft, lineHeight: 1.6, marginBottom: 18 }}>{t.trial_locked_body}</div>
      <Button variant="saffron" full onClick={onUpgrade}><Sparkles size={16} /> {t.trial_get_plus}</Button>
    </div>
  );
}

/* ============================== NAV ============================== */
function BottomNav({ view, setView }) {
  const t = useT();
  const items = [
    { key: "today", label: t.nav_today, icon: Flame },
    { key: "training", label: t.nav_training, icon: Dumbbell },
    { key: "reports", label: t.nav_reports, icon: TrendingUp },
    { key: "settings", label: t.nav_settings, icon: SettingsIcon },
  ];
  return (
    <div style={{
      position: "fixed", bottom: 0, insetInlineStart: 0, insetInlineEnd: 0, background: TOKENS.paperRaised,
      borderTop: `1px solid ${TOKENS.line}`, display: "flex", justifyContent: "center", zIndex: 30,
    }}>
      <div style={{ maxWidth: 480, width: "100%", display: "flex" }}>
        {items.map(({ key, label, icon: Icon }) => {
          const active = view === key;
          return (
            <button key={key} onClick={() => setView(key)} style={{
              flex: 1, background: "none", border: "none", padding: "11px 0 9px", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              color: active ? TOKENS.herbDeep : TOKENS.inkSoft,
            }}>
              <Icon size={19} strokeWidth={active ? 2.4 : 2} />
              <span style={{ fontSize: 10.5, fontWeight: active ? 700 : 500 }}>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================== ROOT APP ============================== */
export default function App() {
  const [lang, setLang] = useState("en");
  const [profile, setProfile] = useState(null);
  const [logs, setLogs] = useState({});
  const [foodCache, setFoodCache] = useState({});
  const [view, setView] = useState("today");
  const [editingProfile, setEditingProfile] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [ready, setReady] = useState(false);
  const [viewedISO, setViewedISO] = useState(todayISO());
  const [trainingPlan, setTrainingPlan] = useState(null);
  const [weights, setWeights] = useState([]);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [todayDate, setTodayDate] = useState(todayISO());
  const [planInfo, setPlanInfo] = useState(null);
  const [toast, setToast] = useState(null);
  useEffect(() => {
    let timer;
    const onToast = (e) => { setToast((e.detail && e.detail.key) || "save_failed"); clearTimeout(timer); timer = setTimeout(() => setToast(null), 4000); };
    window.addEventListener("yb-toast", onToast);
    return () => { window.removeEventListener("yb-toast", onToast); clearTimeout(timer); };
  }, []);
  const [upgradeReason, setUpgradeReason] = useState(null);

  const refreshPlan = useCallback(async (opts = {}) => {
    try { const s = await billingCall("status", opts); setPlanInfo(s); return s; } catch (e) { return null; }
  }, []);
  const planCtx = useMemo(() => ({
    planInfo, refreshPlan, lang, openUpgrade: (reason) => setUpgradeReason(reason || "general"),
  }), [planInfo, refreshPlan, lang]);

  useEffect(() => {
    const onUpgrade = (e) => { setUpgradeReason((e.detail && e.detail.reason) || "general"); refreshPlan(); };
    const onRefresh = () => refreshPlan();
    window.addEventListener("yb-upgrade", onUpgrade);
    window.addEventListener("yb-plan-refresh", onRefresh);
    return () => { window.removeEventListener("yb-upgrade", onUpgrade); window.removeEventListener("yb-plan-refresh", onRefresh); };
  }, [refreshPlan]);

  // Any day that's now in the past and was never explicitly closed gets
  // auto-closed (both locally and in the DB) so a forgotten day doesn't
  // stay editable forever. Reopening it (via the existing Reopen button)
  // still works, but it auto-closes again the next time the date rolls over.
  function autoCloseOverdueDays(logsSnapshot, currentToday) {
    const overdue = Object.entries(logsSnapshot).filter(([date, day]) => date < currentToday && !day.closed);
    if (!overdue.length) return;
    overdue.forEach(([date]) => setDayClosed(date, true));
    setLogs((prev) => {
      const next = { ...prev };
      overdue.forEach(([date]) => { next[date] = { ...(next[date] || emptyDay()), closed: true }; });
      return next;
    });
  }

  useEffect(() => {
    injectFonts();
    (async () => {
      const [p, l, la, fc, tp, w] = await Promise.all([
        loadProfile(), loadLogs(), loadLang(), loadFoodCache(), loadTrainingPlan(), loadWeights(),
      ]);
      setWeights(w || []);
      // Targets are fully derived from the profile, so recompute them rather
      // than trust stored values that may predate a formula change.
      if (p) setProfile({ ...p, ...computeTargets(p) });
      if (l) setLogs(l);
      if (la) setLang(la);
      else { const l = initialLang(); setLang(l); saveLang(l); }
      if (fc) setFoodCache(fc);
      if (tp) setTrainingPlan(tp);
      setReady(true);
      // Existing training plans start their 14-day trial now.
      refreshPlan({ startTrial: !!tp });
      // Coming back from the FIB app: check the payment we were waiting for.
      const pending = getPendingPayment();
      if (pending) {
        billingCall("check_payment", { paymentId: pending }).then(async (r) => {
          if (r.status === "PAID") { setPendingPayment(null); await refreshPlan(); setUpgradeReason("paid"); }
          else if (["DECLINED", "CANCELED", "REFUNDED"].includes(r.status)) setPendingPayment(null);
        }).catch(() => {});
      }
      if (l) autoCloseOverdueDays(l, todayISO());
    })();
  }, []);

  // Detect the date rolling over past midnight while the app stays open,
  // and auto-close whatever day just became "yesterday".
  const logsRef = useRef(logs);
  useEffect(() => { logsRef.current = logs; }, [logs]);
  useEffect(() => {
    const interval = setInterval(() => {
      const nowISO = todayISO();
      if (nowISO !== todayDate) {
        setTodayDate(nowISO);
        // Still looking at "today" from before midnight? Move to the new day.
        setViewedISO((v) => (v === todayDate ? nowISO : v));
        autoCloseOverdueDays(logsRef.current, nowISO);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [todayDate]);

  const t = DICT[lang];
  const today = todayDate;
  const log = logs[viewedISO] || { meals: [], exercises: [], closed: false };

  function cacheEntriesFor(meals) {
    let nextCache = foodCache;
    let changed = false;
    meals.forEach((meal) => {
      const key = normalizeFoodName(meal.name);
      if (!key) return;
      const prev = nextCache[key];
      nextCache = { ...nextCache, [key]: {
        name: meal.name, calories: meal.calories, protein: meal.protein, carbs: meal.carbs, fat: meal.fat,
        count: (prev ? prev.count : 0) + 1, lastAt: Date.now(),
      } };
      changed = true;
      upsertFoodCacheEntry(meal);
    });
    if (changed) setFoodCache(nextCache);
  }

  async function handleAddMeal(meal) {
    const id = await insertMealRow(viewedISO, meal);
    if (!id) { notify("save_failed"); return; }
    const savedMeal = { ...meal, id };
    setLogs((prev) => {
      const day = prev[viewedISO] || { meals: [], exercises: [], closed: false };
      return { ...prev, [viewedISO]: { ...day, meals: [...(day.meals || []), savedMeal] } };
    });
    cacheEntriesFor([savedMeal]);
  }
  async function handleAddMeals(meals) {
    if (!meals.length) return;
    const saved = [];
    for (const meal of meals) {
      const id = await insertMealRow(viewedISO, meal);
      if (id) saved.push({ ...meal, id });
    }
    if (saved.length < meals.length) notify("save_failed");
    if (!saved.length) return;
    setLogs((prev) => {
      const day = prev[viewedISO] || { meals: [], exercises: [], closed: false };
      return { ...prev, [viewedISO]: { ...day, meals: [...(day.meals || []), ...saved] } };
    });
    cacheEntriesFor(saved);
  }
  async function handleAddExercise(ex) {
    const id = await insertExerciseRow(viewedISO, ex);
    if (!id) { notify("save_failed"); return; }
    const savedEx = { ...ex, id };
    setLogs((prev) => {
      const day = prev[viewedISO] || { meals: [], exercises: [], closed: false };
      return { ...prev, [viewedISO]: { ...day, exercises: [...(day.exercises || []), savedEx] } };
    });
  }
  function handleDeleteMeal(mealId) {
    setLogs((prev) => {
      const day = prev[viewedISO] || { meals: [], exercises: [], closed: false };
      return { ...prev, [viewedISO]: { ...day, meals: (day.meals || []).filter((m) => m.id !== mealId) } };
    });
    deleteMealRow(mealId);
  }
  function handleDeleteExercise(exId) {
    setLogs((prev) => {
      const day = prev[viewedISO] || { meals: [], exercises: [], closed: false };
      return { ...prev, [viewedISO]: { ...day, exercises: (day.exercises || []).filter((e) => e.id !== exId) } };
    });
    deleteExerciseRow(exId);
  }
  async function handleCompleteWorkout(entry) {
    const id = await insertExerciseRow(today, entry);
    if (!id) { notify("save_failed"); return; }
    const savedEx = { ...entry, id };
    setLogs((prev) => {
      const day = prev[today] || { meals: [], exercises: [], closed: false };
      return { ...prev, [today]: { ...day, closed: false, exercises: [...(day.exercises || []), savedEx] } };
    });
  }
  function handleCloseDay() {
    setLogs((prev) => {
      const day = prev[viewedISO] || { meals: [], exercises: [], closed: false };
      return { ...prev, [viewedISO]: { ...day, closed: true } };
    });
    setDayClosed(viewedISO, true);
    setShowSummary(true);
  }
  function handleReopenDay() {
    setLogs((prev) => {
      const day = prev[viewedISO] || { meals: [], exercises: [], closed: false };
      return { ...prev, [viewedISO]: { ...day, closed: false } };
    });
    setDayClosed(viewedISO, false);
    setShowSummary(false);
  }
  function handleLangChange(l) {
    setLang(l);
    saveLang(l);
    try { localStorage.setItem(LANG_STORAGE_KEY, l); } catch (e) {}
  }
  function handleProfileSaved(p) {
    setProfile(p);
    saveProfile(p);
    setEditingProfile(false);
    setView("today");
  }
  async function handleSaveTrainingPlan(plan) {
    setTrainingPlan(plan);
    const id = await saveTrainingPlan(plan);
    if (id && id !== plan._id) setTrainingPlan((prev) => (prev ? { ...prev, _id: id } : prev));
  }
  // Logging a weight also updates the profile, so calorie and protein targets follow the body.
  async function handleLogWeight(w) {
    const ok = await saveWeightRow(today, w);
    if (!ok) { notify("save_failed"); return false; }
    setWeights((prev) => [...prev.filter((x) => x.date !== today), { date: today, weight: w }].sort((a, b) => (a.date < b.date ? -1 : 1)));
    if (profile) {
      const base = { ...profile, weight: w };
      const next = { ...base, ...computeTargets(base) };
      setProfile(next);
      saveProfile(next);
    }
    return true;
  }
  function handleUpdateWaist(waistCm) {
    const next = { ...profile, waist: waistCm };
    setProfile(next);
    saveProfile(next);
  }

  const dir = t.dir;

  if (!ready) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: TOKENS.herbDeep }}>
        <Loader2 className="spin" size={26} />
      </div>
    );
  }

  return (
    <I18nContext.Provider value={t}>
     <PlanContext.Provider value={planCtx}>
      <div dir={dir} style={{
        "--font-body": t.fontBody, "--font-display": t.fontDisplay,
        background: TOKENS.paper, color: TOKENS.ink, minHeight: "100vh",
        fontFamily: "var(--font-body)", position: "relative",
      }}>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          .spin { animation: spin 1s linear infinite; }
          input:focus { border-color: ${TOKENS.herb} !important; }
          * { box-sizing: border-box; }
          html, body { background: ${TOKENS.paper}; margin: 0; padding: 0; min-height: 100%; width: 100%; overflow-x: hidden; }
          button svg, a svg { pointer-events: none; }
          input, select, textarea { font-size: 16px !important; }
        `}</style>

        <div style={{ padding: "18px 18px 0", maxWidth: 480, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
            <img src="/logo-splash.png" alt="YourBite" width="640" height="123" style={{ height: 24, width: "auto", display: "block" }} />
            <div style={{ fontSize: 10.5, color: TOKENS.inkSoft }}>{t.tagline}</div>
          </div>
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setLangMenuOpen((o) => !o)}
              title={t.settings_language}
              style={{
                width: 34, height: 34, borderRadius: 999, background: "transparent", border: "none",
                display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
              }}
            >
              <Globe size={17} color={TOKENS.inkSoft} style={{ pointerEvents: "none" }} />
            </button>
            {langMenuOpen && (
              <>
                <div onClick={() => setLangMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 60 }} />
                <div style={{
                  position: "absolute", top: "calc(100% + 6px)", insetInlineEnd: 0, zIndex: 61,
                  background: TOKENS.paperRaised, border: `1px solid ${TOKENS.line}`, borderRadius: 12,
                  boxShadow: "0 8px 24px rgba(30,30,20,.14)", minWidth: 160, overflow: "hidden",
                }}>
                  {LANGS.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => { handleLangChange(l.code); setLangMenuOpen(false); }}
                      style={{
                        width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
                        padding: "10px 13px", background: l.code === lang ? `${TOKENS.herb}14` : "transparent", border: "none",
                        cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 13.5,
                        color: l.code === lang ? TOKENS.herbDeep : TOKENS.ink, fontWeight: l.code === lang ? 700 : 500,
                      }}
                    >
                      <span style={{ pointerEvents: "none" }}>{l.label}</span>
                      {l.code === lang && <Check size={14} color={TOKENS.herbDeep} style={{ pointerEvents: "none" }} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {(!profile || editingProfile) ? (
          <Onboarding
            existing={editingProfile ? profile : null}
            onSaved={handleProfileSaved}
            onCancel={editingProfile ? () => setEditingProfile(false) : null}
          />
        ) : (
          <>
            {view === "today" && (
              <TodayView
                profile={profile} log={log} foodCache={foodCache}
                viewedISO={viewedISO} onChangeDate={setViewedISO} logs={logs}
                onAddMeal={handleAddMeal} onAddMeals={handleAddMeals} onAddExercise={handleAddExercise}
                onDeleteMeal={handleDeleteMeal} onDeleteExercise={handleDeleteExercise}
                onCloseDay={handleCloseDay} onOpenSummary={() => setShowSummary(true)}
              />
            )}
            {view === "reports" && <ReportsView logs={logs} target={profile.calorieTarget} proteinTarget={profile.proteinTarget} weights={weights} profile={profile} onLogWeight={handleLogWeight} />}
            {view === "training" && (
              <TrainingView
                profile={profile} plan={trainingPlan}
                onSavePlan={handleSaveTrainingPlan}
                onUpdateWaist={handleUpdateWaist} lang={lang}
                todayLog={logs[today] || { meals: [], exercises: [], closed: false }}
                onCompleteWorkout={handleCompleteWorkout}
              />
            )}
            {view === "settings" && (
              <SettingsView lang={lang} onLangChange={handleLangChange} onEditProfile={() => setEditingProfile(true)} />
            )}
            <BottomNav view={view} setView={setView} />
          </>
        )}

        {showSummary && profile && (
          <DaySummaryModal
            onClose={() => setShowSummary(false)}
            onReopen={(log.closed || viewedISO < today) ? handleReopenDay : null}
            target={profile.calorieTarget}
            consumed={(log.meals || []).reduce((s, m) => s + m.calories, 0)}
            burned={(log.exercises || []).reduce((s, e) => s + e.caloriesBurned, 0)}
            mealsCount={(log.meals || []).length}
            exCount={(log.exercises || []).length}
          />
        )}

        {upgradeReason && <UpgradeModal reason={upgradeReason} onClose={() => setUpgradeReason(null)} />}
        {toast && t[toast] && (
          <div role="status" style={{
            position: "fixed", bottom: 84, insetInlineStart: 16, insetInlineEnd: 16, zIndex: 70, display: "flex", justifyContent: "center", pointerEvents: "none",
          }}>
            <div style={{ maxWidth: 440, background: TOKENS.ink, color: TOKENS.cream, borderRadius: 12, padding: "11px 15px", fontSize: 13.5, lineHeight: 1.45, boxShadow: "0 8px 24px rgba(0,0,0,.25)" }}>
              {t[toast]}
            </div>
          </div>
        )}
      </div>
     </PlanContext.Provider>
    </I18nContext.Provider>
  );
}





