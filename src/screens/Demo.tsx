import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomSheet } from "../libs/BottomSheet";

// -- Simple content components for the bottom sheets --

const SimpleContent = ({ message }: { message: string }) => (
  <View style={contentStyles.container}>
    <Text style={contentStyles.title}>Hello!</Text>
    <Text style={contentStyles.body}>{message}</Text>
  </View>
);

const ITEMS = Array.from({ length: 8 }, (_, i) => ({
  id: String(i),
  title: `Item ${i + 1}`,
  subtitle: `Description for item ${i + 1}`,
}));

const ListContent = () => (
  <View style={contentStyles.container}>
    <Text style={contentStyles.title}>Custom Content</Text>
    <FlatList
      data={ITEMS}
      scrollEnabled={false}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={() => <View style={contentStyles.separator} />}
      renderItem={({ item }) => (
        <View style={contentStyles.listItem}>
          <Text style={contentStyles.listTitle}>{item.title}</Text>
          <Text style={contentStyles.listSubtitle}>{item.subtitle}</Text>
        </View>
      )}
    />
  </View>
);

const SecondSheetContent = ({ label }: { label: string }) => (
  <View style={contentStyles.container}>
    <Text style={contentStyles.title}>Sheet: {label}</Text>
    <Text style={contentStyles.body}>
      This is a separate bottom sheet instance identified by its own key.
    </Text>
  </View>
);

// -- Demo screen --

export const Demo = () => {
  const { top } = useSafeAreaInsets();
  const { create, open, close, toggle, remove } = useBottomSheet();

  const [status, setStatus] = useState("Ready");
  const [sheetACreated, setSheetACreated] = useState(false);
  const [sheetBCreated, setSheetBCreated] = useState(false);

  // 1. Create & Toggle
  const handleCreateAndToggle = async () => {
    await create("basic", SimpleContent, { message: "This is a basic bottom sheet." }, {});
    setStatus("Created 'basic' sheet");
    // Small delay so the ref is registered before opening
    setTimeout(() => toggle("basic"), 100);
  };

  // 2. Custom content
  const handleCustomContent = async () => {
    await create("custom", ListContent, {}, {});
    setStatus("Created 'custom' sheet");
    setTimeout(() => open("custom"), 100);
  };

  // 3. Callbacks
  const handleCallbacks = async () => {
    await create(
      "callbacks",
      SimpleContent,
      { message: "Watch the status text above for callback events." },
      {
        onToggle: (isOpened) =>
          setStatus(`onToggle fired: isOpened=${isOpened}`),
        onDismiss: () => setStatus("onDismiss fired"),
      }
    );
    setStatus("Created 'callbacks' sheet");
    setTimeout(() => open("callbacks"), 100);
  };

  // 4. Multiple sheets
  const handleCreateSheetA = async () => {
    await create("sheet-a", SecondSheetContent, { label: "A" }, {});
    setSheetACreated(true);
    setStatus("Created sheet A");
    setTimeout(() => open("sheet-a"), 100);
  };

  const handleCreateSheetB = async () => {
    await create("sheet-b", SecondSheetContent, { label: "B" }, {});
    setSheetBCreated(true);
    setStatus("Created sheet B");
    setTimeout(() => open("sheet-b"), 100);
  };

  // 5. Remove
  const handleRemove = async () => {
    try {
      await remove("basic");
      setStatus("Removed 'basic' sheet");
    } catch {
      setStatus("Nothing to remove (create a sheet first)");
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: top + 16 }]}
    >
      <Text style={styles.heading}>BottomSheet Demo</Text>

      <View style={styles.statusBox}>
        <Text style={styles.statusLabel}>Status</Text>
        <Text style={styles.statusText}>{status}</Text>
      </View>

      {/* Section 1 */}
      <Text style={styles.sectionTitle}>1. Create & Toggle</Text>
      <DemoButton
        title="Create & Toggle Basic Sheet"
        onPress={handleCreateAndToggle}
      />

      {/* Section 2 */}
      <Text style={styles.sectionTitle}>2. Custom Content</Text>
      <DemoButton
        title="Open Sheet with List"
        onPress={handleCustomContent}
      />

      {/* Section 3 */}
      <Text style={styles.sectionTitle}>3. Callbacks</Text>
      <DemoButton
        title="Open Sheet with Callbacks"
        onPress={handleCallbacks}
      />

      {/* Section 4 */}
      <Text style={styles.sectionTitle}>4. Multiple Sheets</Text>
      <View style={styles.row}>
        <DemoButton title="Open Sheet A" onPress={handleCreateSheetA} />
        <DemoButton title="Open Sheet B" onPress={handleCreateSheetB} />
      </View>
      {(sheetACreated || sheetBCreated) && (
        <View style={styles.row}>
          {sheetACreated && (
            <DemoButton
              title="Toggle A"
              onPress={() => toggle("sheet-a")}
              variant="secondary"
            />
          )}
          {sheetBCreated && (
            <DemoButton
              title="Toggle B"
              onPress={() => toggle("sheet-b")}
              variant="secondary"
            />
          )}
        </View>
      )}

      {/* Section 5 */}
      <Text style={styles.sectionTitle}>5. Remove</Text>
      <DemoButton title="Remove 'basic' Sheet" onPress={handleRemove} />
    </ScrollView>
  );
};

// -- Reusable button component --

const DemoButton = ({
  title,
  onPress,
  variant = "primary",
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      variant === "secondary" && styles.buttonSecondary,
      pressed && styles.buttonPressed,
    ]}
  >
    <Text
      style={[
        styles.buttonText,
        variant === "secondary" && styles.buttonTextSecondary,
      ]}
    >
      {title}
    </Text>
  </Pressable>
);

// -- Styles --

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f5f5f7",
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  heading: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
    color: "#1a1a1a",
  },
  statusBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 15,
    color: "#333",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#555",
    marginBottom: 8,
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 4,
  },
  button: {
    flex: 1,
    backgroundColor: "#007aff",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonSecondary: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#007aff",
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  buttonTextSecondary: {
    color: "#007aff",
  },
});

const contentStyles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
    color: "#1a1a1a",
  },
  body: {
    fontSize: 15,
    color: "#555",
    lineHeight: 22,
  },
  separator: {
    height: 1,
    backgroundColor: "#eee",
  },
  listItem: {
    paddingVertical: 12,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  listSubtitle: {
    fontSize: 13,
    color: "#888",
    marginTop: 2,
  },
});
