import React from "react";
import { View, Text, Button, StyleSheet, Alert } from "react-native";
import { ref, remove, update } from "firebase/database";
import { db } from "../firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function TaskItem({ task, online, uid }) {
  const toggleComplete = async () => {
    if (online) {
      await update(ref(db, `tasks/${uid}/${task.id}`), {
        completed: !task.completed,
      });
    } else {
      await updateLocal();
    }
  };

  const updateLocal = async () => {
    const json = await AsyncStorage.getItem(`tasks_${uid}`);
    const list = json ? JSON.parse(json) : [];
    const updated = list.map((t) =>
      t.title === task.title ? { ...t, completed: !t.completed } : t
    );
    await AsyncStorage.setItem(`tasks_${uid}`, JSON.stringify(updated));
  };

  const deleteTask = async () => {
    if (online) {
      await remove(ref(db, `tasks/${uid}/${task.id}`));
    } else {
      const json = await AsyncStorage.getItem(`tasks_${uid}`);
      const list = json ? JSON.parse(json) : [];
      const filtered = list.filter((t) => t.title !== task.title);
      await AsyncStorage.setItem(`tasks_${uid}`, JSON.stringify(filtered));
    }
  };

  return (
    <View style={styles.item}>
      <Text style={[styles.text, task.completed && styles.completed]}>
        {task.title}
      </Text>
      <View style={styles.actions}>
        <Button title={task.completed ? "Undo" : "Done"} onPress={toggleComplete} />
        <Button title="Delete" onPress={deleteTask} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  text: { fontSize: 16 },
  completed: { textDecorationLine: "line-through", color: "gray" },
  actions: { flexDirection: "row", justifyContent: "space-between", marginTop: 5 },
});
