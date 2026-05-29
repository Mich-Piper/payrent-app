// mobile/src/components/PropertyCard.tsx
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

interface Property {
  _id:    string;
  title:  string;
  price:  number;   // kobo annual rent
  type:   string;
  address: { lga: string; state: string };
  images: string[];
  isAvailable: boolean;
  bedrooms: number;
  bathrooms: number;
}

interface Props {
  property:  Property;
  onPress?:  () => void;
}

export default function PropertyCard({ property, onPress }: Props) {
  const annualRent = (property.price / 100).toLocaleString('en-NG');

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.imageWrap}>
        {property.images[0] ? (
          <Image source={{ uri: property.images[0] }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={styles.placeholderText}>🏠</Text>
          </View>
        )}
        <View style={[styles.badge, { backgroundColor: property.isAvailable ? '#e8940a' : '#999' }]}>
          <Text style={styles.badgeText}>{property.isAvailable ? 'Available' : 'Occupied'}</Text>
        </View>
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{property.title}</Text>
        <Text style={styles.location}>📍 {property.address.lga}, {property.address.state}</Text>

        <View style={styles.meta}>
          <Text style={styles.metaItem}>🛏 {property.bedrooms} bed</Text>
          <Text style={styles.metaItem}>🚿 {property.bathrooms} bath</Text>
          <Text style={styles.metaItem}>{property.type}</Text>
        </View>

        <Text style={styles.price}>₦{annualRent}<Text style={styles.perYear}>/yr</Text></Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:        { backgroundColor: '#fff', borderRadius: 14, marginBottom: 14, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 },
  imageWrap:   { position: 'relative' },
  image:       { width: '100%', height: 160, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  placeholder: { backgroundColor: '#f5f5f5', alignItems: 'center', justifyContent: 'center' },
  placeholderText: { fontSize: 40 },
  badge:       { position: 'absolute', top: 10, right: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText:   { color: '#fff', fontSize: 11, fontWeight: '700' },
  info:        { padding: 14 },
  title:       { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 4 },
  location:    { fontSize: 12, color: '#777', marginBottom: 8 },
  meta:        { flexDirection: 'row', gap: 12, marginBottom: 8 },
  metaItem:    { fontSize: 12, color: '#555' },
  price:       { fontSize: 18, fontWeight: '800', color: '#e8940a' },
  perYear:     { fontSize: 12, fontWeight: '400', color: '#888' },
});
