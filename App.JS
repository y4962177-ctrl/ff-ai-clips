```javascript
import React, { useState, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  StatusBar,
  Dimensions,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { Video } from 'expo-av';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const COLORS = {
  bg: '#0a0a0a',
  card: '#161616',
  border: '#2a2a2a',
  accent: '#FF6A00',
  accent2: '#FFD600',
  white: '#FFFFFF',
  gray: '#9a9a9a',
};

const TEMPLATES = [
  { id: 't1', name: 'Headshot Rush', icon: 'crosshairs-gps' },
  { id: 't2', name: 'Booyah Edit', icon: 'trophy' },
  { id: 't3', name: 'Zoom Combat', icon: 'fire' },
  { id: 't4', name: 'Clutch Mode', icon: 'flash' },
];

const FILTERS = [
  { id: 'f1', name: 'بدون فلتر', color: 'transparent' },
  { id: 'f2', name: 'حماسي', color: 'rgba(255,106,0,0.25)' },
  { id: 'f3', name: 'ظلام حربي', color: 'rgba(0,0,0,0.4)' },
  { id: 'f4', name: 'برودة', color: 'rgba(0,150,255,0.2)' },
  { id: 'f5', name: 'دموي', color: 'rgba(200,0,0,0.25)' },
];

const TEXTS = [
  'BOOYAH 🔥',
  'CLUTCH MOMENT',
  'NO MERCY',
  'HEADSHOT KING',
  'GG EZ',
];

const TRANSITIONS = [
  { id: 'tr1', name: 'قطع سريع', icon: 'flash-outline' },
  { id: 'tr2', name: 'زوم انفجار', icon: 'radio-button-on-outline' },
  { id: 'tr3', name: 'اهتزاز', icon: 'pulse-outline' },
  { id: 'tr4', name: 'فلاش أبيض', icon: 'flash' },
];

export default function App() {
  const [screen, setScreen] = useState('home'); // home | processing | editor
  const [videoUri, setVideoUri] = useState(null);
  const [clips, setClips] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0].id);
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0].id);
  const [selectedTransition, setSelectedTransition] = useState(TRANSITIONS[0].id);
  const [selectedText, setSelectedText] = useState(null);
  const [isPro, setIsPro] = useState(false);
  const videoRef = useRef(null);

  // --- Pick video ---
  const pickVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const asset = result.assets ? result.assets[0] : result;
      setVideoUri(asset.uri);
      setScreen('processing');
      runAIDetection(asset.uri);
    } catch (e) {
      Alert.alert('خطأ', 'تعذر اختيار الفيديو');
    }
  };

  // --- Mock AI gunfire/action detection ---
  // في تطبيق حقيقي: يجب رفع الفيديو لسيرفر AI (مثل تحليل صوتي/مرئي عبر موديل
  // مدرب على كشف أصوات الطلقات والانفجارات) يرجع timestamps اللقطات الحماسية.
  const runAIDetection = (uri) => {
    setTimeout(() => {
      const fakeDetectedClips = [
        { id: 1, start: 4, end: 9, label: 'Headshot' },
        { id: 2, start: 22, end: 30, label: 'Gunfight' },
        { id: 3, start: 45, end: 53, label: 'Clutch Kill' },
      ];
      setClips(fakeDetectedClips);
      setScreen('editor');
    }, 3500);
  };

  // --- Save video ---
  const saveVideo = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('صلاحية مطلوبة', 'يرجى السماح بالوصول للمعرض لحفظ الفيديو');
        return;
      }
      if (videoUri) {
        await MediaLibrary.saveToLibraryAsync(videoUri);
        Alert.alert(
          'تم الحفظ ✅',
          isPro
            ? 'تم حفظ الفيديو بدون علامة مائية'
            : 'تم حفظ الفيديو (يحتوي على علامة مائية FF AI Clips)'
        );
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل حفظ الفيديو');
    }
  };

  // --- Remove watermark (paywall mock) ---
  const removeWatermark = () => {
    Alert.alert(
      'إزالة العلامة المائية - Pro',
      'اشترك الآن مقابل 1.99$ لإزالة العلامة المائية نهائياً من كل الفيديوهات',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'دفع 1.99$',
          onPress: () => {
            // هنا يتم ربط نظام الدفع الحقيقي مثل expo-in-app-purchases / RevenueCat
            setIsPro(true);
            Alert.alert('تم بنجاح 🎉', 'تم تفعيل النسخة Pro، العلامة المائية أُزيلت');
          },
        },
      ]
    );
  };

  const resetApp = () => {
    setVideoUri(null);
    setClips([]);
    setSelectedTemplate(TEMPLATES[0].id);
    setSelectedFilter(FILTERS[0].id);
    setSelectedTransition(TRANSITIONS[0].id);
    setSelectedText(null);
    setScreen('home');
  };

  // ============ HOME SCREEN ============
  const renderHome = () => (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.homeHeader}>
        <FontAwesome5 name="fire" size={34} color={COLORS.accent} />
        <Text style={styles.appTitle}>FF AI Clips</Text>
        <Text style={styles.appSubtitle}>قص لقطاتك الحماسية بالذكاء الاصطناعي</Text>
      </View>

      <View style={styles.heroCard}>
        <MaterialCommunityIcons name="movie-open-outline" size={64} color={COLORS.gray} />
        <Text style={styles.heroText}>قم برفع فيديو قيم بلاي من فري فاير</Text>
        <Text style={styles.heroSubText}>
          سيقوم الذكاء الاصطناعي تلقائياً بتحديد لحظات إطلاق النار والاشتباكات وقصها لك
        </Text>
      </View>

      <TouchableOpacity style={styles.bigButton} onPress={pickVideo} activeOpacity={0.85}>
        <Ionicons name="cloud-upload-outline" size={28} color={COLORS.bg} />
        <Text style={styles.bigButtonText}>رفع فيديو قيم بلاي</Text>
      </TouchableOpacity>

      <View style={styles.featuresRow}>
        <View style={styles.featureItem}>
          <Ionicons name="flash-outline" size={22} color={COLORS.accent} />
          <Text style={styles.featureText}>قص تلقائي</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="color-filter-outline" size={22} color={COLORS.accent} />
          <Text style={styles.featureText}>فلاتر حماسية</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="volume-mute-outline" size={22} color={COLORS.accent} />
          <Text style={styles.featureText}>بدون موسيقى</Text>
        </View>
      </View>

      {isPro && (
        <View style={styles.proBadge}>
          <Ionicons name="star" size={16} color={COLORS.accent2} />
          <Text style={styles.proBadgeText}>حساب Pro مفعّل</Text>
        </View>
      )}
    </SafeAreaView>
  );

  // ============ PROCESSING SCREEN ============
  const renderProcessing = () => (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.center}>
        <FontAwesome5 name="crosshairs" size={50} color={COLORS.accent} />
        <ActivityIndicator size="large" color={COLORS.accent} style={{ marginTop: 24 }} />
        <Text style={styles.processingTitle}>جاري تحليل الفيديو...</Text>
        <Text style={styles.processingSub}>
          الذكاء الاصطناعي يبحث عن لقطات إطلاق النار والاشتباكات
        </Text>
        <View style={styles.processingSteps}>
          <Text style={styles.stepText}>🔍 تحليل الصوت...</Text>
          <Text style={styles.stepText}>🎯 كشف الاشتباكات...</Text>
          <Text style={styles.stepText}>✂️ تجهيز القص...</Text>
        </View>
      </View>
    </SafeAreaView>
  );

  // ============ EDITOR SCREEN ============
  const currentFilterColor = FILTERS.find((f) => f.id === selectedFilter)?.color;

  const renderEditor = () => (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.editorHeader}>
        <TouchableOpacity onPress={resetApp}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.editorTitle}>تعديل الفيديو</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Video Preview */}
        <View style={styles.videoPreviewWrap}>
          {videoUri ? (
            <Video
              ref={videoRef}
              source={{ uri: videoUri }}
              style={styles.videoPreview}
              useNativeControls
              resizeMode="cover"
              isMuted={false}
            />
          ) : (
            <View style={[styles.videoPreview, styles.center]}>
              <Text style={{ color: COLORS.gray }}>لا يوجد فيديو</Text>
            </View>
          )}
          <View style={[styles.filterOverlay, { backgroundColor: currentFilterColor }]} pointerEvents="none" />
          {selectedText && (
            <View style={styles.textOverlay} pointerEvents="none">
              <Text style={styles.overlayText}>{selectedText}</Text>
            </View>
          )}
          {!isPro && (
            <View style={styles.watermark} pointerEvents="none">
              <Text style={styles.watermarkText}>FF AI Clips</Text>
            </View>
          )}
        </View>

        {/* Detected Clips */}
        <Text style={styles.sectionTitle}>🎯 اللقطات المكتشفة</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          {clips.map((clip) => (
            <View key={clip.id} style={styles.clipChip}>
              <FontAwesome5 name="fire" size={14} color={COLORS.accent} />
              <Text style={styles.clipChipText}>{clip.label}</Text>
              <Text style={styles.clipChipTime}>
                {clip.start}s - {clip.end}s
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Templates */}
        <Text style={styles.sectionTitle}>🎬 قوالب فري فاير</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          {TEMPLATES.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[
                styles.optionCard,
                selectedTemplate === t.id && styles.optionCardActive,
              ]}
              onPress={() => setSelectedTemplate(t.id)}
            >
              <MaterialCommunityIcons
                name={t.icon}
                size={26}
                color={selectedTemplate === t.id ? COLORS.bg : COLORS.accent}
              />
              <Text
                style={[
                  styles.optionCardText,
                  selectedTemplate === t.id && { color: COLORS.bg },
                ]}
              >
                {t.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Transitions */}
        <Text style={styles.sectionTitle}>⚡ الانتقالات</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          {TRANSITIONS.map((tr) => (
            <TouchableOpacity
              key={tr.id}
              style={[
                styles.optionCard,
                selectedTransition === tr.id && styles.optionCardActive,
              ]}
              onPress={() => setSelectedTransition(tr.id)}
            >
              <Ionicons
                name={tr.icon}
                size={24}
                color={selectedTransition === tr.id ? COLORS.bg : COLORS.accent}
              />
              <Text
                style={[
                  styles.optionCardText,
                  selectedTransition === tr.id && { color: COLORS.bg },
                ]}
              >
                {tr.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Filters */}
        <Text style={styles.sectionTitle}>🎨 فلاتر الألوان</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.id}
              style={[
                styles.filterDot,
                { backgroundColor: f.color === 'transparent' ? COLORS.card : f.color },
                selectedFilter === f.id && styles.filterDotActive,
              ]}
              onPress={() => setSelectedFilter(f.id)}
            >
              <Text style={styles.filterDotLabel}>{f.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Texts */}
        <Text style={styles.sectionTitle}>💬 نصوص حماسية</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalList}>
          <TouchableOpacity
            style={[styles.optionCard, !selectedText && styles.optionCardActive]}
            onPress={() => setSelectedText(null)}
          >
            <Text style={[styles.optionCardText, !selectedText && { color: COLORS.bg }]}>بدون</Text>
          </TouchableOpacity>
          {TEXTS.map((txt) => (
            <TouchableOpacity
              key={txt}
              style={[
                styles.optionCard,
                selectedText === txt && styles.optionCardActive,
              ]}
              onPress={() => setSelectedText(txt)}
            >
              <Text
                style={[
                  styles.optionCardText,
                  selectedText === txt && { color: COLORS.bg },
                ]}
              >
                {txt}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Audio note */}
        <View style={styles.audioNote}>
          <Ionicons name="volume-mute-outline" size={18} color={COLORS.gray} />
          <Text style={styles.audioNoteText}>
            لا يتم إضافة أي موسيقى — فقط أصوات اللعبة الأصلية من الفيديو
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.saveBtn} onPress={saveVideo}>
            <Ionicons name="download-outline" size={20} color={COLORS.bg} />
            <Text style={styles.saveBtnText}>حفظ الفيديو</Text>
          </TouchableOpacity>

          {!isPro && (
            <TouchableOpacity style={styles.proBtn} onPress={removeWatermark}>
              <Ionicons name="star-outline" size={20} color={COLORS.white} />
              <Text style={styles.proBtnText}>ازالة العلامة المائية Pro $1.99</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <>
      {screen === 'home' && renderHome()}
      {screen === 'processing' && renderProcessing()}
      {screen === 'editor' && renderEditor()}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },

  // Home
  homeHeader: { alignItems: 'center', marginTop: 30, marginBottom: 10 },
  appTitle: { color: COLORS.white, fontSize: 28, fontWeight: '900', marginTop: 8, letterSpacing: 1 },
  appSubtitle: { color: COLORS.gray, fontSize: 13, marginTop: 4 },

  heroCard: {
    backgroundColor: COLORS.card,
    marginHorizontal: 20,
    marginTop: 30,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  heroText: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginTop: 14, textAlign: 'center' },
  heroSubText: { color: COLORS.gray, fontSize: 12, marginTop: 8, textAlign: 'center', lineHeight: 18 },

  bigButton: {
    backgroundColor: COLORS.accent,
    marginHorizontal: 20,
    marginTop: 26,
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    shadowColor: COLORS.accent,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  bigButtonText: { color: COLORS.bg, fontSize: 17, fontWeight: '900', marginLeft: 8 },

  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 36,
    paddingHorizontal: 20,
  },
  featureItem: { alignItems: 'center' },
  featureText: { color: COLORS.gray, fontSize: 11, marginTop: 6 },

  proBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.accent2,
  },
  proBadgeText: { color: COLORS.accent2, fontSize: 11, fontWeight: '700', marginLeft: 4 },

  // Processing
  processingTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', marginTop: 20 },
  processingSub: { color: COLORS.gray, fontSize: 13, marginTop: 8, textAlign: 'center' },
  processingSteps: { marginTop: 30, alignItems: 'flex-start' },
  stepText: { color: COLORS.gray, fontSize: 13, marginVertical: 4 },

  // Editor
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  editorTitle: { color: COLORS.white, fontSize: 16, fontWeight: '800' },

  videoPreviewWrap: {
    width: width - 40,
    height: 280,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  videoPreview: { width: '100%', height: '100%' },
  filterOverlay: { ...StyleSheet.absoluteFillObject },
  textOverlay: {
    position: 'absolute',
    bottom: 50,
    width: '100%',
    alignItems: 'center',
  },
  overlayText: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '900',
    textShadowColor: COLORS.accent,
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 2 },
  },
  watermark: { position: 'absolute', bottom: 10, right: 12 },
  watermarkText: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '700' },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 22,
    marginBottom: 10,
    marginHorizontal: 20,
  },
  horizontalList: { paddingHorizontal: 16 },

  clipChip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 4,
    alignItems: 'center',
    minWidth: 100,
  },
  clipChipText: { color: COLORS.white, fontSize: 12, fontWeight: '700', marginTop: 4 },
  clipChipTime: { color: COLORS.gray, fontSize: 10, marginTop: 2 },

  optionCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 4,
    alignItems: 'center',
    minWidth: 90,
  },
  optionCardActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  optionCardText: { color: COLORS.white, fontSize: 11, fontWeight: '700', marginTop: 6, textAlign: 'center' },

  filterDot: {
    width: 80,
    height: 60,
    borderRadius: 10,
    marginHorizontal: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingBottom: 6,
  },
  filterDotActive: { borderColor: COLORS.accent, borderWidth: 2 },
  filterDotLabel: { color: COLORS.white, fontSize: 10, fontWeight: '700' },

  audioNote: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  audioNoteText: { color: COLORS.gray, fontSize: 11, marginLeft: 8, flex: 1 },

  actionsRow: { marginHorizontal: 20, marginTop: 24, gap: 12 },
  s
