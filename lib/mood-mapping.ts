
// Mood Mapping Logic
// Maps X (Energy) and Y (Pleasantness) to emotion tags.
// Range: 0-10 for both.

interface MoodMapping {
    primary: string;
    secondary: string[];
}

export function getMoodTags(x: number, y: number): string[] {
    // Standard Coordinates:
    // X (Pleasantness): Low (0) -> High (10).
    // Y (Energy): Low (0) -> High (10).

    // 1. High Energy + High Pleasantness (Top Right)
    if (x > 5 && y > 5) {
        if (x > 8 && y > 8) return ["Ecstatic", "Thrilled", "Euphoric", "Unstoppable"];
        if (y > 8) return ["Excited", "Enthusiastic", "Energetic", "Lively"];
        return ["Happy", "Optimistic", "Confident", "Focused"];
    }

    // 2. Low Energy + High Pleasantness (Bottom Right)
    if (x > 5 && y <= 5) {
        if (x > 8 && y < 2) return ["Serene", "Zen", "Blissful"];
        if (y < 3) return ["Calm", "Relaxed", "Peaceful", "Content"];
        return ["Chill", "Observant", "Thoughtful", "Grateful"];
    }

    // 3. High Energy + Low Pleasantness (Top Left)
    if (x <= 5 && y > 5) {
        if (x < 2 && y > 8) return ["Furious", "Enraged", "Panicked"];
        if (y > 7) return ["Angry", "Frustrated", "Anxious", "Stressed"];
        return ["Irritated", "Restless", "Nervous", "Tense"];
    }

    // 4. Low Energy + Low Pleasantness (Bottom Left)
    if (x <= 5 && y <= 5) {
        if (x < 2 && y < 2) return ["Depressed", "Despair", "Hopeless"];
        if (y < 3) return ["Sad", "Lonely", "Exhausted", "Drain"];
        return ["Bored", "Tired", "Gloomy", "Apathetic"];
    }

    // Fallback/Center
    return ["Neutral", "Okay", "Fine", "Balanced"];
}

export function getGreeting(y: number): string {
    if (y > 7) return "You're glowing!";
    if (y > 4) return "How are you feeling?";
    if (y > 2) return "It's okay not to be okay.";
    return "Here for you.";
}
