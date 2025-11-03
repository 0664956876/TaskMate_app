import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Button,
  StyleSheet,
  Alert,
} from "react-native";
import { auth, db } from "../firebaseConfig";
import {
  ref,
  onValue,
  push,
  remove,
  update,
  get,
} from "firebase/database";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import TaskItem from "../components/TaskItem";

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [online, setOnline] = useState(true);

  const uid = auth.currentUser?.uid;

  useEffect(() => {
    const unsubscribeNet = NetInfo.addEventListener((state) =>
      setOnline(state.isConnected)
    );

    if (online) {
      const tasksRef = ref(db, `tasks/${uid}`);
      const unsubscribe = onValue(tasksRef, async (snapshot) => {
        const data = snapshot.val() || {};
        const list = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setTasks(list);
        await AsyncStorage.setItem(`tasks_${uid}`, JSON.stringify(list));
      });
      return () => unsubscribe();
    } else {
      loadOffline();
    }

    return () => unsubscribeNet();
  }, [online]);

  const loadOffline = async () => {
    const json = await AsyncStorage.getItem(`tasks_${uid}`);
    if (json) setTasks(JSON.parse(json));
  };

  const syncLocalTasks = async () => {
    const json = await AsyncStorage.getItem(`tasks_${uid}`);
    const local = json ? JSON.parse(json) : [];
    for (let task of local.filter((t) => t._local)) {
      const taskRef = ref(db, `tasks/${uid}`);
      await push(taskRef, { title: task.title, completed: false });
      task._local = false;
    }
    await AsyncStorage.setItem(`tasks_${uid}`, JSON.stringify(local));
  };

  useEffect(() => {
    if (online) syncLocalTasks();
  }, [online]);

  return (
    <View style={styles.container}>
      <Button
        title="Add Task"
        onPress={() => navigation.navigate("AddTask", { online })}
      />
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem task={item} online={online} uid={uid} />
        )}
      />
      <Button title="Profile" onPress={() => navigation.navigate("Profile")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
});
