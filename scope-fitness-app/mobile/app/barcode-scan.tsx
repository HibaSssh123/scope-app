import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Screen } from '../src/components/Screen';
import { AppText } from '../src/components/AppText';
import { Header } from '../src/components/ui/Header';
import { Button } from '../src/components/Button';
import { EmptyState } from '../src/components/ui/EmptyState';
import { NutritionApi, Food, MealType } from '../src/api/client';
import { colors, mealTypeLabel, radius, spacing } from '../src/theme';

export default function BarcodeScan() {
  const params = useLocalSearchParams<{ mealType?: string }>();
  const mealType = (params.mealType as MealType) || 'SNACK';

  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);
  const [looking, setLooking] = useState(false);
  const [found, setFound] = useState<Food | null>(null);
  const [qty, setQty] = useState('1');
  const [adding, setAdding] = useState(false);
  const lastCode = useRef<string | null>(null);

  async function handleScan(code: string) {
    if (looking || lastCode.current === code) return;
    lastCode.current = code;
    setScanning(false);
    setLooking(true);
    try {
      const food = await NutritionApi.lookupBarcode(code);
      setFound(food);
    } catch {
      Alert.alert('Not found', "Couldn't find a product for this barcode.", [
        { text: 'Try again', onPress: () => { lastCode.current = null; setScanning(true); } },
      ]);
    } finally {
      setLooking(false);
    }
  }

  async function addFood() {
    if (!found) return;
    const q = parseFloat(qty) || 1;
    setAdding(true);
    try {
      await NutritionApi.logMeal(mealType, [{ foodId: found.id, quantity: q }]);
      Alert.alert('Added', `${found.name} added to ${mealTypeLabel[mealType]}.`);
      router.back();
    } catch {
      Alert.alert('Could not add', 'Please try again.');
    } finally {
      setAdding(false);
    }
  }

  if (!permission) {
    return <Screen scroll={false}><ActivityIndicator color={colors.primary} /></Screen>;
  }

  if (!permission.granted) {
    return (
      <Screen>
        <Header title="Scan barcode" back />
        <EmptyState icon="camera-outline" title="Camera access needed" subtitle="Allow camera access to scan a product's barcode." />
        <Button title="Allow camera" onPress={requestPermission} icon="camera-outline" />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.lg }}>
        <Header title="Scan barcode" subtitle={`Adding to ${mealTypeLabel[mealType]}`} back />
      </View>

      <View style={styles.cameraWrap}>
        {scanning && (
          <CameraView
            style={StyleSheet.absoluteFillObject}
            barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128'] }}
            onBarcodeScanned={(e) => handleScan(e.data)}
          />
        )}
        <View style={styles.frame} />
        {looking && (
          <View style={styles.overlay}>
            <ActivityIndicator color={colors.primary} size="large" />
            <AppText style={{ color: colors.white, marginTop: spacing.sm }}>Looking up product…</AppText>
          </View>
        )}
        {!scanning && !looking && !found && (
          <View style={styles.overlay}>
            <AppText style={{ color: colors.white }}>Point the camera at a barcode</AppText>
          </View>
        )}
      </View>

      {found && (
        <Card style={styles.resultCard}>
          <AppText style={{ fontWeight: '700' }}>{found.name}</AppText>
          <AppText variant="muted">{found.calories} kcal · per {found.servingUnit}</AppText>
          <View style={styles.macroRow}>
            <AppText variant="tiny">P {Math.round(found.protein)}g</AppText>
            <AppText variant="tiny">C {Math.round(found.carbs)}g</AppText>
            <AppText variant="tiny">F {Math.round(found.fat)}g</AppText>
          </View>
          <View style={styles.addRow}>
            <TextInput style={styles.qtyInput} value={qty} onChangeText={setQty} keyboardType="decimal-pad" />
            <View style={{ flex: 1 }}>
              <Button title="Add to diary" onPress={addFood} loading={adding} icon="checkmark-circle-outline" />
            </View>
          </View>
          <Pressable onPress={() => { setFound(null); lastCode.current = null; setScanning(true); }}>
            <AppText style={{ color: colors.primary, textAlign: 'center', marginTop: spacing.sm }}>Scan another</AppText>
          </Pressable>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cameraWrap: { flex: 1, margin: spacing.xl, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.card },
  frame: {
    position: 'absolute', top: '30%', left: '15%', right: '15%', bottom: '40%',
    borderWidth: 2, borderColor: colors.primary, borderRadius: radius.lg,
  },
  overlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center',
  },
  resultCard: { margin: spacing.xl, marginTop: 0 },
  macroRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  addRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginTop: spacing.md },
  qtyInput: {
    width: 56, color: colors.text, backgroundColor: colors.cardAlt, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border, textAlign: 'center', paddingVertical: 12,
  },
});
