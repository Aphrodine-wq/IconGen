import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';

export default function GenerateScreen() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    // TODO: Implement actual generation logic
    setTimeout(() => {
      setIsGenerating(false);
      // router.back();
    }, 2000);
  };

  return (
    <ScrollView className="flex-1 bg-ios-background dark:bg-ios-background-dark">
      <View className="p-6 space-y-6">
        {/* Instructions */}
        <View className="bg-ios-surface dark:bg-ios-surface-dark p-4 rounded-ios-lg border border-ios-separator dark:border-ios-separator-dark">
          <Text className="text-ios-text-primary dark:text-ios-text-primary-dark font-semibold mb-2">
            Describe Your Icon
          </Text>
          <Text className="text-ios-text-secondary dark:text-ios-text-secondary-dark text-sm">
            Enter a detailed description of the icon you want to create. Be specific about style, colors, and elements.
          </Text>
        </View>

        {/* Prompt Input */}
        <View className="space-y-2">
          <Text className="text-ios-text-primary dark:text-ios-text-primary-dark font-medium">
            Prompt
          </Text>
          <TextInput
            className="bg-ios-surface dark:bg-ios-surface-dark border border-ios-separator dark:border-ios-separator-dark rounded-ios-lg p-4 text-ios-text-primary dark:text-ios-text-primary-dark min-h-32"
            placeholder="e.g., A modern rocket icon with blue gradient background..."
            placeholderTextColor="#6E6E73"
            multiline
            numberOfLines={6}
            value={prompt}
            onChangeText={setPrompt}
            textAlignVertical="top"
          />
        </View>

        {/* Style Options */}
        <View className="space-y-2">
          <Text className="text-ios-text-primary dark:text-ios-text-primary-dark font-medium">
            Style
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {['Minimal', 'Flat', 'Gradient', '3D', 'Line Art'].map((style) => (
              <TouchableOpacity
                key={style}
                className="bg-ios-surface2 dark:bg-ios-surface2-dark px-4 py-2 rounded-ios active:opacity-80"
              >
                <Text className="text-ios-text-primary dark:text-ios-text-primary-dark">
                  {style}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          className={`p-5 rounded-ios-lg ${
            isGenerating || !prompt.trim()
              ? 'bg-ios-separator dark:bg-ios-separator-dark'
              : 'bg-ios-primary'
          } active:opacity-80`}
          disabled={isGenerating || !prompt.trim()}
          onPress={handleGenerate}
        >
          <Text className="text-white text-lg font-semibold text-center">
            {isGenerating ? 'Generating...' : 'Generate Icon'}
          </Text>
        </TouchableOpacity>

        {/* Cancel Button */}
        <TouchableOpacity
          className="p-5 rounded-ios-lg bg-ios-surface dark:bg-ios-surface-dark border border-ios-separator dark:border-ios-separator-dark active:opacity-80"
          onPress={() => router.back()}
        >
          <Text className="text-ios-text-primary dark:text-ios-text-primary-dark text-lg font-semibold text-center">
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
