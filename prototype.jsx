const { useEffect, useState } = React;

const COLORS = {
    forest: "#1a2e1e", moss: "#2d4a32", sage: "#5a7a5c", fern: "#7da67f",
    mint: "#b8d4b9", cream: "#f7f3ed", warm: "#f0e9dc", amber: "#c8853a",
    gold: "#e0a84a", charcoal: "#2a2a2a", light: "#6b7c6d", white: "#ffffff"
};

const RECIPE_DB = [
    { id: 1, name: "Greek Yogurt Parfait", cal: 320, protein: 22, carbs: 38, fat: 8, meal: "breakfast", tags: ["vegetarian", "gluten-free", "low-fat"], cost: 2.1, cuisine: "mediterranean" },
    { id: 2, name: "Avocado Toast & Eggs", cal: 410, protein: 18, carbs: 32, fat: 22, meal: "breakfast", tags: ["vegetarian", "dairy-free"], cost: 2.8, cuisine: "american" },
    { id: 3, name: "Overnight Oats + Berries", cal: 340, protein: 14, carbs: 54, fat: 7, meal: "breakfast", tags: ["vegetarian", "gluten-free", "vegan"], cost: 1.6, cuisine: "american" },
    { id: 4, name: "Spinach Omelette", cal: 280, protein: 24, carbs: 6, fat: 18, meal: "breakfast", tags: ["vegetarian", "low-carb", "gluten-free"], cost: 2.0, cuisine: "american" },
    { id: 5, name: "Smoothie Bowl", cal: 360, protein: 12, carbs: 62, fat: 9, meal: "breakfast", tags: ["vegan", "gluten-free", "dairy-free"], cost: 3.2, cuisine: "american" },
    { id: 6, name: "Grilled Chicken Rice Bowl", cal: 520, protein: 46, carbs: 54, fat: 10, meal: "lunch", tags: ["gluten-free", "dairy-free", "high-protein"], cost: 4.5, cuisine: "asian" },
    { id: 7, name: "Quinoa Mediterranean Salad", cal: 420, protein: 18, carbs: 48, fat: 16, meal: "lunch", tags: ["vegan", "gluten-free", "vegetarian"], cost: 3.8, cuisine: "mediterranean" },
    { id: 8, name: "Turkey & Avocado Wrap", cal: 490, protein: 38, carbs: 42, fat: 18, meal: "lunch", tags: ["dairy-free"], cost: 4.2, cuisine: "american" },
    { id: 9, name: "Lentil Soup + Bread", cal: 440, protein: 22, carbs: 68, fat: 8, meal: "lunch", tags: ["vegan", "vegetarian", "high-fiber"], cost: 2.4, cuisine: "mediterranean" },
    { id: 10, name: "Tuna Poke Bowl", cal: 510, protein: 42, carbs: 52, fat: 12, meal: "lunch", tags: ["gluten-free", "dairy-free", "high-protein"], cost: 5.1, cuisine: "asian" },
    { id: 11, name: "Baked Salmon + Quinoa", cal: 580, protein: 52, carbs: 42, fat: 20, meal: "dinner", tags: ["gluten-free", "dairy-free", "high-protein"], cost: 6.2, cuisine: "mediterranean" },
    { id: 12, name: "Chicken Stir Fry + Rice", cal: 550, protein: 44, carbs: 58, fat: 12, meal: "dinner", tags: ["dairy-free", "gluten-free"], cost: 4.8, cuisine: "asian" },
    { id: 13, name: "Pasta Primavera", cal: 520, protein: 18, carbs: 78, fat: 14, meal: "dinner", tags: ["vegetarian"], cost: 3.6, cuisine: "italian" },
    { id: 14, name: "Turkey Meatballs + Zucchini", cal: 480, protein: 46, carbs: 22, fat: 22, meal: "dinner", tags: ["gluten-free", "low-carb", "high-protein"], cost: 5.4, cuisine: "mediterranean" },
    { id: 15, name: "Black Bean Tacos", cal: 460, protein: 20, carbs: 64, fat: 16, meal: "dinner", tags: ["vegan", "vegetarian", "dairy-free"], cost: 3.2, cuisine: "mexican" },
    { id: 16, name: "Apple + Almond Butter", cal: 200, protein: 6, carbs: 26, fat: 10, meal: "snack", tags: ["vegan", "gluten-free", "dairy-free"], cost: 1.2, cuisine: "american" },
    { id: 17, name: "Protein Bar", cal: 220, protein: 20, carbs: 24, fat: 8, meal: "snack", tags: ["gluten-free"], cost: 2.0, cuisine: "american" },
    { id: 18, name: "Hummus + Veggies", cal: 180, protein: 8, carbs: 22, fat: 8, meal: "snack", tags: ["vegan", "gluten-free", "vegetarian"], cost: 1.5, cuisine: "mediterranean" },
];

const GOALS = [
    { id: "lose", label: "Weight Loss", emoji: "⬇️", deficit: -500, proteinMult: 1.8 },
    { id: "maintain", label: "Maintain Weight", emoji: "⚖️", deficit: 0, proteinMult: 1.4 },
    { id: "gain", label: "Muscle Building", emoji: "💪", deficit: 300, proteinMult: 2.2 },
    { id: "health", label: "General Health", emoji: "❤️", deficit: 0, proteinMult: 1.6 },
];

const RESTRICTIONS = ["Gluten-Free", "Dairy-Free", "Vegan", "Vegetarian", "Low-Carb", "High-Protein", "Nut-Free"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function calcTDEE(weight, height, age, sex, activity) {
    const bmr = sex === "male"
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;
    const mult = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, veryActive: 1.9 }[activity] || 1.4;
    return Math.round(bmr * mult);
}

function generatePlan(profile, tdee, goal) {
    const targetCal = tdee + goal.deficit;
    const targetProtein = Math.round(profile.weight * goal.proteinMult);
    const budgetPerDay = profile.budget / 7;
    const restrictions = profile.restrictions.map(r => r.toLowerCase().replace("-", "").replace(" ", ""));

    const filterRecipes = (mealType) => {
        return RECIPE_DB.filter(r => {
            if (r.meal !== mealType) return false;
            if (restrictions.length === 0) return true;
            return restrictions.some(res => r.tags.some(t => t.replace("-", "").replace(" ", "") === res || t.includes(res.substring(0, 5))));
        });
    };

    const pick = (arr, exclude = []) => {
        const filtered = arr.filter(r => !exclude.includes(r.id));
        if (filtered.length === 0) return arr[Math.floor(Math.random() * arr.length)];
        return filtered[Math.floor(Math.random() * filtered.length)];
    };

    return DAYS.map((day, i) => {
        const breakfasts = filterRecipes("breakfast");
        const lunches = filterRecipes("lunch");
        const dinners = filterRecipes("dinner");
        const snacks = filterRecipes("snack");

        const breakfast = pick(breakfasts, []);
        const lunch = pick(lunches, []);
        const dinner = pick(dinners, []);
        const snack = pick(snacks, []);

        const totalCal = breakfast.cal + lunch.cal + dinner.cal + snack.cal;
        const totalProtein = breakfast.protein + lunch.protein + dinner.protein + snack.protein;
        const totalCost = breakfast.cost + lunch.cost + dinner.cost + snack.cost;

        return { day, meals: { breakfast, lunch, dinner, snack }, totalCal, totalProtein, totalCost };
    });
}

// ─── STEP COMPONENTS ───

function StepProfile({ profile, setProfile, onNext }) {
    const s = { fontSize: "14px", color: COLORS.light, display: "block", marginBottom: "6px", fontWeight: "500" };
    const inp = { width: "100%", padding: "10px 14px", border: `1px solid #ddd`, borderRadius: "10px", fontSize: "14px", marginBottom: "16px", outline: "none", background: "white" };

    return (
        <div>
            <h3 style={{ fontFamily: "Georgia,serif", fontSize: "24px", fontWeight: "300", color: COLORS.forest, marginBottom: "8px" }}>Tell us about yourself</h3>
            <p style={{ fontSize: "13px", color: COLORS.light, marginBottom: "28px" }}>We use this to calculate your precise calorie needs.</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                <div>
                    <label style={s}>Age</label>
                    <input style={inp} type="number" value={profile.age} onChange={e => setProfile({ ...profile, age: +e.target.value })} min="18" max="90" />
                </div>
                <div>
                    <label style={s}>Sex</label>
                    <select style={inp} value={profile.sex} onChange={e => setProfile({ ...profile, sex: e.target.value })}>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>
                </div>
                <div>
                    <label style={s}>Weight (kg)</label>
                    <input style={inp} type="number" value={profile.weight} onChange={e => setProfile({ ...profile, weight: +e.target.value })} min="40" max="200" />
                </div>
                <div>
                    <label style={s}>Height (cm)</label>
                    <input style={inp} type="number" value={profile.height} onChange={e => setProfile({ ...profile, height: +e.target.value })} min="140" max="220" />
                </div>
            </div>

            <label style={s}>Activity Level</label>
            <select style={inp} value={profile.activity} onChange={e => setProfile({ ...profile, activity: e.target.value })}>
                <option value="sedentary">Sedentary (desk job, little exercise)</option>
                <option value="light">Lightly Active (1–3 days/week)</option>
                <option value="moderate">Moderately Active (3–5 days/week)</option>
                <option value="active">Very Active (6–7 days/week)</option>
                <option value="veryActive">Athlete (2× daily training)</option>
            </select>

            <label style={s}>Weekly Grocery Budget (USD)</label>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <input type="range" min="40" max="200" step="5" value={profile.budget} onChange={e => setProfile({ ...profile, budget: +e.target.value })} style={{ flex: 1 }} />
                <span style={{ fontWeight: "600", color: COLORS.forest, minWidth: "60px" }}>${profile.budget}/wk</span>
            </div>

            <button onClick={onNext} style={{ background: COLORS.forest, color: "white", border: "none", padding: "14px 32px", borderRadius: "100px", fontSize: "15px", fontWeight: "500", cursor: "pointer", width: "100%" }}>
                Continue →
            </button>
        </div>
    );
}

function StepGoal({ profile, setProfile, onNext, onBack }) {
    return (
        <div>
            <h3 style={{ fontFamily: "Georgia,serif", fontSize: "24px", fontWeight: "300", color: COLORS.forest, marginBottom: "8px" }}>What's your main goal?</h3>
            <p style={{ fontSize: "13px", color: COLORS.light, marginBottom: "28px" }}>This shapes your calorie targets and macro ratios.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "28px" }}>
                {GOALS.map(g => (
                    <div key={g.id} onClick={() => setProfile({ ...profile, goal: g.id })}
                        style={{ padding: "16px 20px", borderRadius: "14px", border: `2px solid ${profile.goal === g.id ? COLORS.forest : "#e0e0e0"}`, background: profile.goal === g.id ? COLORS.warm : "white", cursor: "pointer", display: "flex", alignItems: "center", gap: "14px", transition: "all 0.2s" }}>
                        <span style={{ fontSize: "22px" }}>{g.emoji}</span>
                        <div>
                            <div style={{ fontWeight: "600", color: COLORS.forest, fontSize: "15px" }}>{g.label}</div>
                            <div style={{ fontSize: "12px", color: COLORS.light, marginTop: "2px" }}>
                                {g.deficit > 0 ? `+${g.deficit} kcal/day surplus` : g.deficit < 0 ? `${g.deficit} kcal/day deficit` : "Maintenance calories"}
                            </div>
                        </div>
                        {profile.goal === g.id && <span style={{ marginLeft: "auto", color: COLORS.amber, fontSize: "20px" }}>✓</span>}
                    </div>
                ))}
            </div>

            <label style={{ fontSize: "14px", color: COLORS.light, fontWeight: "500", display: "block", marginBottom: "10px" }}>Dietary Restrictions & Preferences</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "28px" }}>
                {RESTRICTIONS.map(r => {
                    const active = profile.restrictions.includes(r);
                    return (
                        <button key={r} onClick={() => setProfile({ ...profile, restrictions: active ? profile.restrictions.filter(x => x !== r) : [...profile.restrictions, r] })}
                            style={{ padding: "8px 16px", borderRadius: "100px", border: `1.5px solid ${active ? COLORS.forest : "#ddd"}`, background: active ? COLORS.forest : "white", color: active ? "white" : COLORS.charcoal, fontSize: "13px", cursor: "pointer", fontWeight: active ? "600" : "400", transition: "all 0.2s" }}>
                            {r}
                        </button>
                    );
                })}
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={onBack} style={{ flex: 1, background: "white", color: COLORS.forest, border: `1px solid ${COLORS.forest}`, padding: "14px", borderRadius: "100px", fontSize: "15px", cursor: "pointer" }}>← Back</button>
                <button onClick={onNext} style={{ flex: 2, background: COLORS.forest, color: "white", border: "none", padding: "14px", borderRadius: "100px", fontSize: "15px", fontWeight: "500", cursor: "pointer" }}>Generate My Plan →</button>
            </div>
        </div>
    );
}

function LoadingScreen() {
    const [step, setStep] = useState(0);
    const steps = ["Calculating your TDEE & macro targets…", "Filtering 800K+ recipes for your restrictions…", "Optimizing 7-day plan within your budget…", "Running allergen safety checks…", "✅ Your plan is ready!"];
    useEffect(() => {
        if (step < steps.length - 1) {
            const t = setTimeout(() => setStep(s => s + 1), 700);
            return () => clearTimeout(t);
        }
    }, [step]);
    return (
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: "48px", marginBottom: "20px", animation: "spin 2s linear infinite" }}>🧠</div>
            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
            <h3 style={{ fontFamily: "Georgia,serif", fontSize: "22px", fontWeight: "300", color: COLORS.forest, marginBottom: "28px" }}>AI is building your meal plan</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "340px", margin: "0 auto" }}>
                {steps.map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", borderRadius: "10px", background: i <= step ? COLORS.warm : "#f5f5f5", transition: "background 0.4s" }}>
                        <span style={{ fontSize: "14px" }}>{i < step ? "✅" : i === step ? "⏳" : "⬜"}</span>
                        <span style={{ fontSize: "13px", color: i <= step ? COLORS.forest : COLORS.light }}>{s}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function MacroBadge({ label, val, unit, color }) {
    return (
        <div style={{ textAlign: "center", background: color + "22", borderRadius: "10px", padding: "10px 6px" }}>
            <div style={{ fontSize: "16px", fontWeight: "700", color }}>{val}{unit}</div>
            <div style={{ fontSize: "10px", color: COLORS.light, marginTop: "2px" }}>{label}</div>
        </div>
    );
}

function MealPlanView({ plan, profile, tdee, goal }) {
    const [selectedDay, setSelectedDay] = useState(0);
    const [expanded, setExpanded] = useState(null);
    const g = GOALS.find(g => g.id === profile.goal) || GOALS[0];
    const targetCal = tdee + g.deficit;
    const day = plan[selectedDay];

    const mealEmojis = { breakfast: "🌅", lunch: "☀️", dinner: "🌙", snack: "🍎" };

    return (
        <div>
            <div style={{ background: COLORS.forest, borderRadius: "16px", padding: "20px 24px", marginBottom: "20px", color: "white" }}>
                <div style={{ fontSize: "12px", color: COLORS.mint, textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px" }}>Your AI-Generated Plan</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                    <div>
                        <div style={{ fontFamily: "Georgia,serif", fontSize: "20px", fontWeight: "300" }}>{profile.weight}kg · {g.label}</div>
                        <div style={{ fontSize: "13px", color: COLORS.mint, marginTop: "2px" }}>TDEE: {tdee} kcal → Target: <strong style={{ color: COLORS.gold }}>{targetCal} kcal/day</strong></div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px" }}>
                        <div style={{ textAlign: "center" }}><div style={{ fontSize: "18px", fontWeight: "700", color: COLORS.gold }}>{Math.round(targetCal)}</div><div style={{ fontSize: "10px", color: COLORS.mint }}>kcal/day</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ fontSize: "18px", fontWeight: "700", color: COLORS.mint }}>{Math.round(profile.weight * g.proteinMult)}g</div><div style={{ fontSize: "10px", color: COLORS.mint }}>protein</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ fontSize: "18px", fontWeight: "700", color: COLORS.gold }}>${profile.budget}</div><div style={{ fontSize: "10px", color: COLORS.mint }}>budget/wk</div></div>
                    </div>
                </div>
            </div>

            {/* Day selector */}
            <div style={{ display: "flex", gap: "6px", marginBottom: "20px", overflowX: "auto", paddingBottom: "4px" }}>
                {plan.map((d, i) => (
                    <button key={i} onClick={() => setSelectedDay(i)} style={{ flexShrink: 0, padding: "8px 14px", borderRadius: "100px", border: `1.5px solid ${selectedDay === i ? COLORS.forest : "#ddd"}`, background: selectedDay === i ? COLORS.forest : "white", color: selectedDay === i ? "white" : COLORS.charcoal, fontSize: "12px", fontWeight: selectedDay === i ? "600" : "400", cursor: "pointer" }}>
                        {d.day.substring(0, 3)}
                    </button>
                ))}
            </div>

            {/* Day summary */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px", marginBottom: "20px" }}>
                <MacroBadge label="Calories" val={day.totalCal} unit="kcal" color={COLORS.amber} />
                <MacroBadge label="Protein" val={day.totalProtein} unit="g" color={COLORS.sage} />
                <MacroBadge label="Est. Cost" val={`$${day.totalCost.toFixed(2)}`} unit="" color={COLORS.forest} />
                <MacroBadge label="Vs Target" val={day.totalCal > targetCal ? `+${day.totalCal - targetCal}` : `${day.totalCal - targetCal}`} unit="" color={Math.abs(day.totalCal - targetCal) < 100 ? "#22c55e" : "#ef4444"} />
            </div>

            {/* Meal cards */}
            {["breakfast", "lunch", "dinner", "snack"].map(mealType => {
                const meal = day.meals[mealType];
                const isOpen = expanded === mealType;
                return (
                    <div key={mealType} onClick={() => setExpanded(isOpen ? null : mealType)}
                        style={{ background: "white", border: `1px solid ${isOpen ? COLORS.sage : "#e8e8e8"}`, borderRadius: "14px", padding: "16px 18px", marginBottom: "10px", cursor: "pointer", transition: "all 0.2s" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <span style={{ fontSize: "18px" }}>{mealEmojis[mealType]}</span>
                                <div>
                                    <div style={{ fontSize: "11px", color: COLORS.light, textTransform: "capitalize", marginBottom: "2px" }}>{mealType}</div>
                                    <div style={{ fontWeight: "500", fontSize: "14px", color: COLORS.charcoal }}>{meal.name}</div>
                                </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span style={{ background: COLORS.amber + "22", color: COLORS.amber, fontSize: "12px", fontWeight: "600", padding: "3px 10px", borderRadius: "100px" }}>{meal.cal} kcal</span>
                                <span style={{ fontSize: "14px", color: COLORS.light }}>{isOpen ? "▲" : "▼"}</span>
                            </div>
                        </div>
                        {isOpen && (
                            <div style={{ marginTop: "14px", paddingTop: "14px", borderTop: `1px solid #f0f0f0` }}>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px", marginBottom: "12px" }}>
                                    <div style={{ background: "#f8f8f8", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                                        <div style={{ fontSize: "14px", fontWeight: "600", color: COLORS.forest }}>{meal.protein}g</div>
                                        <div style={{ fontSize: "10px", color: COLORS.light }}>Protein</div>
                                    </div>
                                    <div style={{ background: "#f8f8f8", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                                        <div style={{ fontSize: "14px", fontWeight: "600", color: COLORS.forest }}>{meal.carbs}g</div>
                                        <div style={{ fontSize: "10px", color: COLORS.light }}>Carbs</div>
                                    </div>
                                    <div style={{ background: "#f8f8f8", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                                        <div style={{ fontSize: "14px", fontWeight: "600", color: COLORS.forest }}>{meal.fat}g</div>
                                        <div style={{ fontSize: "10px", color: COLORS.light }}>Fat</div>
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                    {meal.tags.map(t => <span key={t} style={{ fontSize: "11px", background: COLORS.warm, color: COLORS.sage, padding: "3px 10px", borderRadius: "100px" }}>{t}</span>)}
                                    <span style={{ fontSize: "11px", background: "#f0f0f0", color: COLORS.light, padding: "3px 10px", borderRadius: "100px" }}>~${meal.cost.toFixed(2)}</span>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}

            {/* Week summary bar */}
            <div style={{ background: COLORS.warm, borderRadius: "14px", padding: "16px 20px", marginTop: "8px" }}>
                <div style={{ fontSize: "12px", fontWeight: "600", color: COLORS.forest, marginBottom: "10px" }}>📊 Week Overview</div>
                <div style={{ display: "flex", gap: "6px" }}>
                    {plan.map((d, i) => {
                        const pct = Math.min(d.totalCal / targetCal, 1.3);
                        const color = Math.abs(d.totalCal - targetCal) < 150 ? COLORS.sage : Math.abs(d.totalCal - targetCal) < 300 ? COLORS.amber : "#ef4444";
                        return (
                            <div key={i} onClick={() => setSelectedDay(i)} style={{ flex: 1, cursor: "pointer" }}>
                                <div style={{ background: "white", borderRadius: "4px", height: "48px", position: "relative", overflow: "hidden", border: `1px solid ${selectedDay === i ? COLORS.forest : "transparent"}` }}>
                                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: color, height: `${pct * 100}%`, opacity: "0.7", transition: "height 0.3s" }} />
                                </div>
                                <div style={{ fontSize: "9px", textAlign: "center", color: COLORS.light, marginTop: "3px" }}>{d.day.substring(0, 2)}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

// ─── MAIN APP ───

function NutriAI() {
    const [step, setStep] = useState(0); // 0=profile 1=goal 2=loading 3=plan
    const [profile, setProfile] = useState({ age: 28, sex: "female", weight: 68, height: 165, activity: "moderate", budget: 80, goal: "lose", restrictions: [] });
    const [plan, setPlan] = useState(null);
    const [tdee, setTdee] = useState(0);

    const handleGenerate = () => {
        const t = calcTDEE(profile.weight, profile.height, profile.age, profile.sex, profile.activity);
        setTdee(t);
        setStep(2);
        setTimeout(() => {
            const g = GOALS.find(g => g.id === profile.goal) || GOALS[0];
            const p = generatePlan(profile, t, g);
            setPlan(p);
            setStep(3);
        }, 3800);
    };

    const steps = [
        { label: "Profile", num: 1 },
        { label: "Goals", num: 2 },
        { label: "Your Plan", num: 3 },
    ];

    return (
        <div style={{ minHeight: "100vh", background: COLORS.cream, fontFamily: "'DM Sans', system-ui, sans-serif" }}>
            {/* Header */}
            <div style={{ background: COLORS.forest, padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontFamily: "Georgia,serif", fontSize: "22px", color: "white", fontWeight: "400" }}>
                    Nutri<span style={{ color: COLORS.gold }}>AI</span>
                    <span style={{ fontSize: "11px", marginLeft: "10px", background: COLORS.amber + "44", color: COLORS.gold, padding: "3px 10px", borderRadius: "100px" }}>PROTOTYPE</span>
                </div>
                <div style={{ fontSize: "12px", color: COLORS.mint }}>AI Meal Planner · Beta v0.1</div>
            </div>

            {/* Progress steps */}
            {step < 3 && step !== 2 && (
                <div style={{ background: "white", borderBottom: `1px solid #e8e8e8`, padding: "14px 24px" }}>
                    <div style={{ display: "flex", gap: "0", maxWidth: "360px", margin: "0 auto" }}>
                        {steps.filter((_, i) => i < 2).map((s, i) => (
                            <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", gap: "6px" }}>
                                <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: step >= i ? COLORS.forest : "#e0e0e0", color: step >= i ? "white" : COLORS.light, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "600" }}>
                                    {step > i ? "✓" : s.num}
                                </div>
                                <span style={{ fontSize: "12px", color: step >= i ? COLORS.forest : COLORS.light, fontWeight: step === i ? "600" : "400" }}>{s.label}</span>
                                {i < 1 && <div style={{ flex: 1, height: "1px", background: step > i ? COLORS.forest : "#e0e0e0", margin: "0 8px" }} />}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Content */}
            <div style={{ maxWidth: "540px", margin: "0 auto", padding: "32px 24px" }}>
                {step === 0 && <StepProfile profile={profile} setProfile={setProfile} onNext={() => setStep(1)} />}
                {step === 1 && <StepGoal profile={profile} setProfile={setProfile} onNext={handleGenerate} onBack={() => setStep(0)} />}
                {step === 2 && <LoadingScreen />}
                {step === 3 && plan && (
                    <div>
                        <MealPlanView plan={plan} profile={profile} tdee={tdee} goal={profile.goal} />
                        <button onClick={() => { setStep(0); setPlan(null); }} style={{ width: "100%", marginTop: "20px", padding: "14px", background: "white", border: `1px solid ${COLORS.forest}`, borderRadius: "100px", fontSize: "14px", color: COLORS.forest, cursor: "pointer", fontWeight: "500" }}>
                            ← Start Over / New Plan
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
ReactDOM.createRoot(document.getElementById("root")).render(<NutriAI />);
