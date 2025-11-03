import React, { useState } from "react";
import { View, TextInput, Button, Alert, StyleSheet } from "react-native";
import { auth, db } from "../firebaseConfig";
import { ref, push } from "firebase/database";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AddTaskScreen({ navigation, route }) {
  const [title, setTitle] = useState("");
  const online = route.params?.online ?? true;
  const uid = auth.currentUser.uid;

  const saveOffline = async (task) => {
    const json = await AsyncStorage.getItem(`tasks_${uid}`);
    const list = json ? JSON.parse(json) : [];
    list.push(task);
    await AsyncStorage.setItem(`tasks_${uid}`, JSON.stringify(list));
  };

  const saveTask = async () => {
    if (!title.trim()) return Alert.alert("Error", "Enter task title");

    if (online) {
      const taskRef = ref(db, `tasks/${uid}`);
      await push(taskRef, { title, completed: false });
      Alert.alert("Success", "Task added!");
    } else {
      await saveOffline({ title, completed: false, _local: true });
      Alert.alert("Offline", "Task saved locally. Will sync later.");
    }

    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Task title"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />
      <Button title="Save Task" onPress={saveTask} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  input: { borderWidth: 1, padding: 10, marginBottom: 10, borderRadius: 5 },
});
