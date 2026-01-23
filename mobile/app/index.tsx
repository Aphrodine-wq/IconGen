import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Link } from 'expo-router';

export default function HomeScreen() {
  return (
    <ScrollView className="flex-1 bg-ios-background dark:bg-ios-background-dark">
      <View className="p-6 space-y-6">
        {/* Header */}
        <View className="items-center py-8">
          <View className="w-24 h-24 bg-ios-primary rounded-ios-xl items-center justify-center mb-4">
            <Text className="text-white text-4xl">✨</Text>
          </View>
          <Text className="text-3xl font-bold text-ios-text-primary dark:text-ios-text-primary-dark">
            IconGen
          </Text>
          <Text className="text-ios-text-secondary dark:text-ios-text-secondary-dark mt-2">
            AI-Powered Icon Generation
          </Text>
        </View>

        {/* Quick Actions */}
        <View className="space-y-4">
          <Text className="text-lg font-semibold text-ios-text-primary dark:text-ios-text-primary-dark">
            Quick Actions
          </Text>

          <Link href="/generate" asChild>
            <TouchableOpacity className="bg-ios-primary p-6 rounded-ios-lg active:opacity-80">
              <Text className="text-white text-lg font-semibold text-center">
                Generate New Icon
              </Text>
            </TouchableOpacity>
          </Link>

          <TouchableOpacity className="bg-ios-surface dark:bg-ios-surface-dark p-6 rounded-ios-lg border border-ios-separator dark:border-ios-separator-dark active:opacity-80">
            <Text className="text-ios-text-primary dark:text-ios-text-primary-dark text-lg font-semibold text-center">
              View Library
            </Text>
          </TouchableOpacity>

          <TouchableOpacity className="bg-ios-surface dark:bg-ios-surface-dark p-6 rounded-ios-lg border border-ios-separator dark:border-ios-separator-dark active:opacity-80">
            <Text className="text-ios-text-primary dark:text-ios-text-primary-dark text-lg font-semibold text-center">
              Settings
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <View className="space-y-4 mt-8">
          <Text className="text-lg font-semibold text-ios-text-primary dark:text-ios-text-primary-dark">
            Recent Activity
          </Text>
          <View className="bg-ios-surface2 dark:bg-ios-surface2-dark p-8 rounded-ios-lg items-center">
            <Text className="text-ios-text-secondary dark:text-ios-text-secondary-dark">
              No recent icons yet
            </Text>
            <Text className="text-ios-text-secondary dark:text-ios-text-secondary-dark text-sm mt-2">
              Start creating to see your history
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
