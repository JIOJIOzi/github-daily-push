import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Linking,
  StyleSheet, ActivityIndicator, RefreshControl, Platform,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ← 替换为你的后端地址
const SERVER = 'http://172.18.16.157:3000';

// 通知出现时在前台也显示
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ── 颜色主题 ─────────────────────────────────────────────
const C = {
  bg: '#0d1117',
  card: '#161b22',
  border: '#30363d',
  accent: '#58a6ff',
  green: '#3fb950',
  muted: '#8b949e',
  text: '#e6edf3',
  tag: '#1f2937',
};

// ── 语言颜色 ──────────────────────────────────────────────
const LANG_COLOR = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
  Rust: '#dea584', Go: '#00ADD8', Java: '#b07219', C: '#555555',
  'C++': '#f34b7d', Swift: '#F05138', Kotlin: '#7F52FF',
};

export default function App() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    registerForPush();
    loadFromNotification();
    fetchRepos();
  }, []);

  // 注册推送并上报 token
  async function registerForPush() {
    if (!Device.isDevice) return;
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('github_daily', {
        name: 'GitHub 每日热门',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }

    const tokenData = await Notifications.getExpoPushTokenAsync();
    const token = tokenData.data;
    await AsyncStorage.setItem('pushToken', token);

    await fetch(`${SERVER}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    setRegistered(true);
  }

  // 点击通知进入 app 时加载通知里的数据
  async function loadFromNotification() {
    const response = await Notifications.getLastNotificationResponseAsync();
    if (response?.notification?.request?.content?.data?.repos) {
      const repos = JSON.parse(response.notification.request.content.data.repos);
      setRepos(repos);
      setLoading(false);
    }
  }

  // 从服务器拉取最新数据
  async function fetchRepos() {
    try {
      const res = await fetch(`${SERVER}/repos`);
      const data = await res.json();
      setRepos(data);
    } catch (e) {
      console.error('获取失败:', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchRepos();
  }, []);

  const renderRepo = ({ item, index }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.75}
      onPress={() => Linking.openURL(item.url)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.rank}>#{index + 1}</Text>
        <Text style={styles.repoName} numberOfLines={1}>{item.name}</Text>
      </View>

      <Text style={styles.desc} numberOfLines={2}>{item.desc}</Text>

      <View style={styles.cardFooter}>
        {item.lang && item.lang !== 'Unknown' && (
          <View style={styles.langRow}>
            <View style={[styles.langDot, { backgroundColor: LANG_COLOR[item.lang] || C.muted }]} />
            <Text style={styles.langText}>{item.lang}</Text>
          </View>
        )}
        <Text style={styles.stars}>⭐ {formatStars(item.stars)}</Text>
        {item.topics?.map((t) => (
          <View key={t} style={styles.tag}>
            <Text style={styles.tagText}>{t}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔥 GitHub 热门</Text>
        <Text style={styles.subtitle}>
          {registered ? '已开启每日推送' : '正在注册推送...'}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator color={C.accent} style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={repos}
          keyExtractor={(item) => item.url}
          renderItem={renderRepo}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={C.accent}
            />
          }
        />
      )}
    </View>
  );
}

function formatStars(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: {
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  title: { fontSize: 22, fontWeight: '700', color: C.text },
  subtitle: { fontSize: 13, color: C.muted, marginTop: 4 },
  list: { padding: 12 },
  card: {
    backgroundColor: C.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  rank: { fontSize: 12, color: C.muted, width: 28 },
  repoName: { fontSize: 15, fontWeight: '600', color: C.accent, flex: 1 },
  desc: { fontSize: 13, color: C.muted, lineHeight: 18, marginBottom: 8 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  langDot: { width: 10, height: 10, borderRadius: 5 },
  langText: { fontSize: 12, color: C.muted },
  stars: { fontSize: 12, color: C.green },
  tag: { backgroundColor: C.tag, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontSize: 11, color: C.muted },
});
