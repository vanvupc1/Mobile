import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Laptop, Layers, LayoutDashboard, ScanLine, ScrollText } from 'lucide-react-native';
import { ScannerProvider, useScanner } from '@/hooks/useScanner';
import { Colors } from '@/theme/colors';

function TabsContent() {
  const { openScanner } = useScanner();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.brand[600],
        tabBarInactiveTintColor: Colors.slate[400],
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.slate[200],
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tổng quan',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="assets"
        options={{
          title: 'Tài sản',
          tabBarIcon: ({ color, size }) => <Laptop size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan QR',
          tabBarButton: () => (
            <View style={styles.fabWrap}>
              <Pressable
                onPress={() => openScanner('rack')}
                style={({ pressed }) => [styles.fab, pressed && { transform: [{ scale: 0.92 }] }]}
              >
                <ScanLine size={26} color={Colors.white} />
              </Pressable>
              <Text style={styles.fabLabel}>Scan QR</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="warehouse"
        options={{
          title: 'Kho',
          tabBarIcon: ({ color, size }) => <Layers size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="logs"
        options={{
          title: 'Log',
          tabBarIcon: ({ color, size }) => <ScrollText size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}

export default function TabsLayout() {
  return (
    <ScannerProvider>
      <TabsContent />
    </ScannerProvider>
  );
}

const styles = StyleSheet.create({
  fabWrap: {
    top: -18,
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.white,
    shadowColor: Colors.brand[600],
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fabLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.brand[600],
    marginTop: 2,
  },
});
