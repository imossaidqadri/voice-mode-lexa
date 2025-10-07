// Custom tools for the voice assistant

export const weatherTool = {
  name: 'get_weather',
  description: 'Get the current weather for a location',
  parameters: {
    type: 'object',
    properties: {
      location: {
        type: 'string',
        description: 'The city and state, e.g. San Francisco, CA'
      }
    },
    required: ['location']
  },
  handler: async ({ location }) => {
    // In a real app, you'd call a weather API here
    // For demo purposes, we'll return mock data
    const mockWeather = {
      location,
      temperature: Math.floor(Math.random() * 30) + 50, // 50-80°F
      condition: ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy'][Math.floor(Math.random() * 4)],
      humidity: Math.floor(Math.random() * 40) + 40 // 40-80%
    };

    return {
      success: true,
      data: `The weather in ${location} is ${mockWeather.condition} with a temperature of ${mockWeather.temperature}°F and ${mockWeather.humidity}% humidity.`
    };
  }
};

export const jokeTool = {
  name: 'tell_joke',
  description: 'Tell a random joke',
  parameters: {
    type: 'object',
    properties: {
      category: {
        type: 'string',
        description: 'The category of joke (optional)',
        enum: ['programming', 'dad', 'general']
      }
    }
  },
  handler: async ({ category = 'general' }) => {
    const jokes = {
      programming: [
        "Why do programmers prefer dark mode? Because light attracts bugs!",
        "Why do Java developers wear glasses? Because they don't C#!",
        "How many programmers does it take to change a light bulb? None, that's a hardware problem!"
      ],
      dad: [
        "Why don't scientists trust atoms? Because they make up everything!",
        "What do you call a bear with no teeth? A gummy bear!",
        "Why did the scarecrow win an award? He was outstanding in his field!"
      ],
      general: [
        "What did the ocean say to the beach? Nothing, it just waved!",
        "Why don't eggs tell jokes? They'd crack each other up!",
        "What do you call a fake noodle? An impasta!"
      ]
    };

    const categoryJokes = jokes[category] || jokes.general;
    const joke = categoryJokes[Math.floor(Math.random() * categoryJokes.length)];

    return {
      success: true,
      data: joke
    };
  }
};

// Export all tools as an array
export const customTools = [weatherTool, jokeTool];
