import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type City = {
  id: number;
  name: string;
  country?: string;
};

export default function HomeScreen() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<City[]>([]);

  useEffect(() => {
    const keyword = query.trim();

    if (!keyword) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(keyword)}&count=8&language=en&format=json`,
        );
        if (!response.ok) {
          throw new Error("Request failed");
        }

        const data = await response.json();
        const next: City[] = (data.results ?? []).map((item: any) => ({
          id: item.id,
          name: item.name,
          country: item.country,
        }));

        if (!cancelled) {
          setResults(next);
        }
      } catch {
        if (!cancelled) {
          setError("Failed to fetch data");
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Search Cities (Debounce)</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Type city name..."
        style={styles.input}
      />

      {loading ? <ActivityIndicator style={styles.status} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={results}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text style={styles.itemSub}>{item.country ?? "-"}</Text>
          </View>
        )}
        ListEmptyComponent={
          query.trim() && !loading && !error ? (
            <Text style={styles.empty}>No results</Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  status: {
    marginTop: 12,
  },
  error: {
    marginTop: 12,
    color: "#dc2626",
  },
  empty: {
    marginTop: 16,
    color: "#666",
  },
  item: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  itemSub: {
    marginTop: 2,
    color: "#666",
  },
});
