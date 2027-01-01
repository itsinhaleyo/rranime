import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

export default function EpisodeReactions({ apiRoot, animeId, episode, initial }) {
  const [reactions, setReactions] = useState(initial);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const generation = useRef(0);
  useEffect(() => {
    generation.current += 1;
    busy.current = false;
    setPending(false);
    setError('');
    setReactions(initial);
    return () => { generation.current += 1; };
  }, [initial, animeId, episode]);

  async function choose(id) {
    if (busy.current || reactions?.selected === id) return;
    busy.current = true;
    const current = generation.current;
    setPending(true);
    setError('');
    try {
      const response = await fetch(`${apiRoot}/api/episodes/${animeId}/${episode}/reaction`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/vnd.rranime.page+json' },
        body: JSON.stringify({ reaction: id })
      });
      if (!response.ok) throw new Error('Could not save your reaction. Please try again.');
      const result = await response.json();
      if (current === generation.current) setReactions(result);
    } catch (err) {
      if (current === generation.current) setError(err.message || 'Could not save your reaction.');
    } finally {
      if (current === generation.current) { busy.current = false; setPending(false); }
    }
  }

  if (!reactions?.options?.length) return null;
  return <View style={styles.panel}>
    <View style={styles.heading}>
      <FontAwesome6 name="star" solid size={17} color="#ff3c20" />
      <Text style={styles.title}>Episode rating</Text>
    </View>
    <Text style={styles.subtitle}>Choose a reaction to episode {episode}.</Text>
    <View style={styles.options}>
      {reactions.options.map(option => {
        const selected = reactions.selected === option.id;
        return <Pressable key={option.id} accessibilityRole="button" accessibilityState={{ selected, disabled: pending }} disabled={pending} onPress={() => choose(option.id)} style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
          <Image source={{ uri: `${apiRoot}${option.image}` }} style={styles.image} resizeMode="contain" />
          <Text style={styles.label}>{option.label}</Text>
          <Text style={styles.count}>{reactions.counts?.[option.id] || 0}</Text>
        </Pressable>;
      })}
    </View>
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#161920', borderWidth: 1, borderColor: 'rgba(255,255,255,.08)', borderRadius: 15, padding: 18, gap: 8, width: '100%' },
  title: { color: '#f3f4f6', fontSize: 18, fontWeight: '700' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subtitle: { color: '#9ca3af', fontSize: 13 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 24, backgroundColor: '#1c2029', borderWidth: 1, borderColor: 'rgba(255,255,255,.1)' },
  selected: { borderColor: '#ff3c20', backgroundColor: '#38231f' },
  pressed: { opacity: .75 },
  image: { width: 30, height: 30 },
  label: { color: '#f3f4f6', fontSize: 13, fontWeight: '600' },
  count: { color: '#9ca3af', fontSize: 12 },
  error: { color: '#ff927f', fontSize: 13 }
});
