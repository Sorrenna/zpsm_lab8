// App.js
import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Image,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
} from '@react-navigation/drawer';

import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

const STORAGE_KEY = '@quizapp_hasSeenRegulations_v1';
const SPLASH_MIN_MS = 1200;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ======= WSPÓLNE DANE ======= */
const TESTS = [
  { id: 1, title: 'Test #1 - Historia', route: 'Test1' },
  { id: 4, title: 'Test #2 - F1', route: 'Test2' },
  { id: 5, title: 'Test #3 - Skoki narciarskie', route: 'Test3' },
];

/* ======= QUIZY (TASKS) ======= */
const TASKS_HISTORY = [
  {
    question:
      'Który wódz po śmierci Gajusza Mariusza, prowadził wojnę domową z Sullą ?',
    answers: [
      { content: 'LUCJUSZ CYNNA', isCorrect: true },
      { content: 'JULIUSZ CEZAR', isCorrect: false },
      { content: 'LUCJUSZ MURENA', isCorrect: false },
      { content: 'MAREK KRASSUS', isCorrect: false },
    ],
    duration: 30,
  },
  {
    question: 'Kto był pierwszym cesarzem Cesarstwa Rzymskiego?',
    answers: [
      { content: 'OKTAWIAN AUGUST', isCorrect: true },
      { content: 'JULIUSZ CEZAR', isCorrect: false },
      { content: 'NERON', isCorrect: false },
      { content: 'TRAIAN', isCorrect: false },
    ],
    duration: 25,
  },
  {
    question: 'W którym roku upadło Cesarstwo Zachodniorzymskie?',
    answers: [
      { content: '476', isCorrect: true },
      { content: '395', isCorrect: false },
      { content: '1453', isCorrect: false },
      { content: '44 p.n.e.', isCorrect: false },
    ],
    duration: 20,
  },
  {
    question: 'Jak nazywała się słynna rzymska droga łącząca Rzym z Kapuą?',
    answers: [
      { content: 'VIA APPIA', isCorrect: true },
      { content: 'VIA SACRA', isCorrect: false },
      { content: 'VIA LATINA', isCorrect: false },
      { content: 'VIA AUGUSTA', isCorrect: false },
    ],
    duration: 20,
  },
];

/* ======= TEST: F1 ======= */
const TASKS_F1 = [
  {
    question:
      'Jak nazywa się system ułatwiający wyprzedzanie przez zmniejszenie oporu aerodynamicznego?',
    answers: [
      { content: 'DRS', isCorrect: true },
      { content: 'ABS', isCorrect: false },
      { content: 'KERS', isCorrect: false },
      { content: 'ERS', isCorrect: false },
    ],
    duration: 18,
  },
  {
    question: 'Co oznacza żółta flaga na torze F1?',
    answers: [
      { content: 'NIE WYPRZEDZAĆ I ZWOLNIĆ', isCorrect: true },
      { content: 'NATYCHMIAST ZJECHAĆ DO PIT STOP', isCorrect: false },
      { content: 'KONIEC WYŚCIGU', isCorrect: false },
      { content: 'WOLNA JAZDA - MOŻNA WYPRZEDZAĆ', isCorrect: false },
    ],
    duration: 20,
  },
  {
    question: 'Jakim kolorem oznacza się oponę HARD (twardą) w F1?',
    answers: [
      { content: 'BIAŁYM', isCorrect: true },
      { content: 'CZERWONYM', isCorrect: false },
      { content: 'ŻÓŁTYM', isCorrect: false },
      { content: 'ZIELONYM', isCorrect: false },
    ],
    duration: 16,
  },
  {
    question:
      'Ile wynosi rekordowa liczba tytułów mistrza świata kierowców (rekord współdzielony)?',
    answers: [
      { content: '7', isCorrect: true },
      { content: '5', isCorrect: false },
      { content: '8', isCorrect: false },
      { content: '10', isCorrect: false },
    ],
    duration: 22,
  },
];

/* ======= TEST: SKOKI ======= */
const TASKS_SKIJUMP = [
  {
    question: 'Ile konkursów obejmuje Turniej Czterech Skoczni?',
    answers: [
      { content: '4', isCorrect: true },
      { content: '2', isCorrect: false },
      { content: '6', isCorrect: false },
      { content: '8', isCorrect: false },
    ],
    duration: 15,
  },
  {
    question: 'Jak nazywa się punkt konstrukcyjny na skoczni (oznaczenie)?',
    answers: [
      { content: 'PUNKT K', isCorrect: true },
      { content: 'PUNKT Z', isCorrect: false },
      { content: 'PUNKT P', isCorrect: false },
      { content: 'PUNKT M', isCorrect: false },
    ],
    duration: 18,
  },
  {
    question: 'Jak nazywa się technika lotu z nartami ustawionymi w kształt litery V?',
    answers: [
      { content: 'STYL V', isCorrect: true },
      { content: 'STYL NORWESKI', isCorrect: false },
      { content: 'STYL KLASYCZNY', isCorrect: false },
      { content: 'STYL AERODYNAMICZNY', isCorrect: false },
    ],
    duration: 18,
  },
  {
    question: 'Jak nazywa się największy typ skoczni używany do lotów narciarskich?',
    answers: [
      { content: 'SKOCZNIA MAMUCIA', isCorrect: true },
      { content: 'SKOCZNIA NORMALNA', isCorrect: false },
      { content: 'SKOCZNIA ŚREDNIA', isCorrect: false },
      { content: 'SKOCZNIA TRENINGOWA', isCorrect: false },
    ],
    duration: 20,
  },
];

const QUIZZES = {
  Test1: { type: 'historia', tasks: TASKS_HISTORY },
  Test4: { type: 'f1', tasks: TASKS_F1 },
  Test5: { type: 'skoki', tasks: TASKS_SKIJUMP },
};

/* =============== SPLASH SCREEN =============== */
function SplashScreen() {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.container, styles.splashContainer]}>
      <Image
        source={require('./assets/snack-icon.png')}
        style={styles.splashLogo}
        resizeMode="contain"
      />
      <Text style={styles.splashTitle}>Quiz App</Text>
      <ActivityIndicator style={{ marginTop: 14 }} size="large" />
    </SafeAreaView>
  );
}

/* ======= WSPÓLNY NAGŁÓWEK (z burgerem) ======= */
function AppHeader({ title, navigation }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => navigation.toggleDrawer()}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.menuButtonText}>☰</Text>
      </TouchableOpacity>

      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.headerRightSpacer} />
    </View>
  );
}

/* =============== EKRAN POWITALNY (TYLKO 1 RAZ) =============== */
function WelcomeScreen({ onAccept }) {
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.screen}>
        <View style={styles.welcomeHeader}>
          <Text style={styles.welcomeTitle}>Regulamin aplikacji</Text>
          <Text style={styles.welcomeSubtitle}>
            Ten ekran pojawia się tylko przy pierwszym uruchomieniu.
          </Text>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.welcomeContent}>
          <Text style={styles.welcomeText}>
            1. Aplikacja służy do rozwiązywania quizów i prezentacji wyników.
            {'\n\n'}
            2. Wyniki mogą być przechowywane lokalnie na urządzeniu.
            {'\n\n'}
            3. Zabrania się wykorzystywania aplikacji w sposób sprzeczny z prawem.
            {'\n\n'}
            4. Korzystając z aplikacji akceptujesz regulamin i politykę prywatności.
            {'\n\n'}
            5. Ekran regulaminu jest wyświetlany tylko raz (pierwsze uruchomienie).
          </Text>
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.welcomeFooterBar}>
          <TouchableOpacity style={styles.welcomeButton} onPress={onAccept} activeOpacity={0.85}>
            <Text style={styles.welcomeButtonText}>Akceptuję i przechodzę dalej</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </SafeAreaView>
  );
}

/* =============== EKRAN GŁÓWNY =============== */
function HomeScreen({ navigation }) {
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <AppHeader title="Home Page" navigation={navigation} />

      <View style={styles.screen}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          {TESTS.map((test) => (
            <TouchableOpacity
              key={test.id}
              style={styles.card}
              onPress={() => navigation.navigate(test.route)}
              activeOpacity={0.85}
            >
              <Text style={styles.cardTitle}>{test.title}</Text>
              <Text style={styles.cardTags}>#Quiz   #Learning</Text>
              <Text style={styles.cardText}>
                Kliknij, aby rozpocząć quiz i sprawdzić swój wynik.
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.footerBar}>
          <TouchableOpacity
            style={styles.footerInner}
            onPress={() => navigation.navigate('Results')}
            activeOpacity={0.85}
          >
            <Text style={styles.footerText}>Get to know your ranking result</Text>
            <Text style={styles.footerButtonText}>Check!</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </SafeAreaView>
  );
}

/* =============== EKRAN TESTU (DZIAŁAJĄCY QUIZ) =============== */
function TestScreen({ route, navigation }) {
  const title = route?.params?.title || 'Test';
  const quizKey = route?.name;
  const quiz = QUIZZES[quizKey] || { type: 'unknown', tasks: [] };
  const tasks = quiz.tasks;

  const total = tasks.length;

  const [index, setIndex] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [selectedIdx, setSelectedIdx] = React.useState(null);
  const [isAnswered, setIsAnswered] = React.useState(false);
  const [timeLeft, setTimeLeft] = React.useState(total ? tasks[0].duration : 0);
  const [status, setStatus] = React.useState('');

  const current = tasks[index];

  React.useEffect(() => {
    if (!current) return;
    setSelectedIdx(null);
    setIsAnswered(false);
    setStatus('');
    setTimeLeft(current.duration);
  }, [index, current]);

  React.useEffect(() => {
    if (!current) return;
    if (isAnswered) return;

    if (timeLeft <= 0) {
      setIsAnswered(true);
      setStatus('Time is up!');
      return;
    }

    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft, isAnswered, current]);

  const onSelectAnswer = (ans, ansIndex) => {
    if (isAnswered) return;

    setSelectedIdx(ansIndex);
    setIsAnswered(true);

    if (ans.isCorrect) {
      setScore((s) => s + 1);
      setStatus('Correct!');
    } else {
      setStatus('Wrong!');
    }
  };

  const goNext = () => {
    if (!current) return;

    const isLast = index === total - 1;
    if (isLast) {
      const today = new Date().toISOString().slice(0, 10);

      navigation.navigate('TestResult', {
        title,
        type: quiz.type,
        score,
        total,
        date: today,
        nick: 'Marek',
      });
      return;
    }
    setIndex((i) => i + 1);
  };

  const progressPct = total ? Math.round(((index + 1) / total) * 100) : 0;

  if (!current) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <AppHeader title={title} navigation={navigation} />
        <View style={{ padding: 16 }}>
          <Text>Brak zadań w tym quizie.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <AppHeader title={title} navigation={navigation} />

      <View style={styles.screen}>
        <View style={styles.testInfoRow}>
          <Text>Question {index + 1} of {total}</Text>
          <Text>Time: {timeLeft} sec</Text>
        </View>

        <View style={styles.progressBarOuter}>
          <View style={[styles.progressBarInner, { width: `${progressPct}%` }]} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.testScroll}>
          <Text style={styles.questionText}>{current.question}</Text>
          {!!status && <Text style={styles.statusText}>{status}</Text>}

          <View style={styles.answersContainer}>
            {current.answers.map((ans, i) => {
              const isSelected = selectedIdx === i;
              const btnStyle = [styles.answerButton];

              if (isAnswered) {
                if (ans.isCorrect) btnStyle.push(styles.answerCorrect);
                else if (isSelected) btnStyle.push(styles.answerWrong);
              }

              return (
                <TouchableOpacity
                  key={`${ans.content}-${i}`}
                  style={btnStyle}
                  onPress={() => onSelectAnswer(ans, i)}
                  disabled={isAnswered}
                  activeOpacity={0.85}
                >
                  <Text style={styles.answerText}>{ans.content}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.nextButton, !isAnswered && styles.nextButtonDisabled]}
            onPress={goNext}
            disabled={!isAnswered}
            activeOpacity={0.85}
          >
            <Text style={styles.nextButtonText}>
              {index === total - 1 ? 'Finish' : 'Next'}
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </SafeAreaView>
  );
}

/* =============== EKRAN WYNIKU PO TEŚCIE =============== */
function TestResultScreen({ route, navigation }) {
  const { title, type, score, total, date, nick } = route.params || {};
  const percent = total ? Math.round((score / total) * 100) : 0;

  const level =
    percent >= 80 ? 'Excellent' :
    percent >= 60 ? 'Good' :
    percent >= 40 ? 'Average' : 'Needs improvement';

  const newResultRow = {
    nick: nick || 'Marek',
    score: score ?? 0,
    total: total ?? 0,
    type: type || 'unknown',
    date: date || new Date().toISOString().slice(0, 10),
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <AppHeader title="Test Result" navigation={navigation} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }}>
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>{title}</Text>
          <Text style={styles.resultMeta}>Type: {type}</Text>
          <Text style={styles.resultMeta}>Date: {date}</Text>

          <Text style={styles.resultScore}>{score}/{total}</Text>
          <Text style={styles.resultMeta}>{percent}% • {level}</Text>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={() => navigation.navigate('Results', { newResult: newResultRow })}
            activeOpacity={0.85}
          >
            <Text style={styles.nextButtonText}>Go to Results</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.nextButton, { marginTop: 10 }]}
            onPress={() => navigation.navigate('Home')}
            activeOpacity={0.85}
          >
            <Text style={styles.nextButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* =============== EKRAN WYNIKÓW (FLATLIST + REFRESHCONTROL) =============== */
function ResultsScreen({ navigation, route }) {
  const initialResults = [
    { nick: 'Marek', score: 18, total: 20, type: 'historia', date: '18-11-2025' },
    { nick: 'Ola', score: 15, total: 20, type: 'skoki narciarskie', date: '22-11-2025' },
    { nick: 'Kuba', score: 13, total: 20, type: 'historia', date: '11-12-2025' },
    { nick: 'Asia', score: 3, total: 20, type: 'formuła 1', date: '15-12-2025' },
  ];

  const [results, setResults] = React.useState(initialResults);
  const [refreshing, setRefreshing] = React.useState(false);

  const newResult = route?.params?.newResult;

  React.useEffect(() => {
    if (!newResult) return;

    setResults((prev) => [newResult, ...prev]);
    navigation.setParams({ newResult: undefined });
  }, [newResult, navigation]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);

    setTimeout(() => {
      const sorted = [...results].sort((a, b) => (a.date < b.date ? 1 : -1));
      setResults(sorted);
      setRefreshing(false);
    }, 700);
  }, [results]);

  const renderHeader = () => (
    <View style={[styles.tableRow, styles.tableHeaderRow]}>
      <Text style={[styles.tableCell, styles.tableHeaderCell]}>Nick</Text>
      <Text style={[styles.tableCell, styles.tableHeaderCell]}>Score</Text>
      <Text style={[styles.tableCell, styles.tableHeaderCell]}>Type</Text>
      <Text style={[styles.tableCell, styles.tableHeaderCell]}>Date</Text>
    </View>
  );

  const renderItem = ({ item }) => (
    <View style={styles.tableRow}>
      <Text style={styles.tableCell}>{item.nick}</Text>
      <Text style={styles.tableCell}>{item.score}/{item.total}</Text>
      <Text style={styles.tableCell}>{item.type}</Text>
      <Text style={styles.tableCell}>{item.date}</Text>
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <AppHeader title="Results" navigation={navigation} />

      <View style={styles.screen}>
        <View style={[styles.table, { margin: 12, flex: 1 }]}>
          <FlatList
            data={results}
            keyExtractor={(item, index) => `${item.nick}-${item.date}-${item.type}-${index}`}
            renderItem={renderItem}
            ListHeaderComponent={renderHeader}
            stickyHeaderIndices={[0]}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

/* =============== CUSTOM DRAWER =============== */
function CustomDrawerContent(props) {
  const { navigation } = props;

  const go = (routeName) => {
    navigation.navigate(routeName);
    navigation.closeDrawer();
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{ flex: 1, padding: 0 }}
      >
        <View style={styles.drawerContainer}>
          <View style={styles.drawerTop}>
            <Text style={styles.drawerTitle}>Quiz App</Text>

            <View style={styles.drawerImagePlaceholder} />

            <TouchableOpacity
              style={styles.drawerButton}
              onPress={() => go('Home')}
              activeOpacity={0.85}
            >
              <Text style={styles.drawerButtonText}>Home Page</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.drawerButton}
              onPress={() => go('Results')}
              activeOpacity={0.85}
            >
              <Text style={styles.drawerButtonText}>Results</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.drawerBottom}>
            {TESTS.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={styles.drawerButton}
                onPress={() => go(t.route)}
                activeOpacity={0.85}
              >
                <Text style={styles.drawerButtonText}>{t.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </DrawerContentScrollView>
    </SafeAreaView>
  );
}

/* =============== DRAWER NAV =============== */
function MainDrawerNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="Results" component={ResultsScreen} />

      <Drawer.Screen
        name="Test1"
        component={TestScreen}
        initialParams={{ title: 'Test #1 - Historia' }}
      />
      <Drawer.Screen
        name="Test2"
        component={TestScreen}
        initialParams={{ title: 'Test #2 - F1' }}
      />
      <Drawer.Screen
        name="Test3"
        component={TestScreen}
        initialParams={{ title: 'Test #3 - Skoki narciarskie' }}
      />

      <Drawer.Screen
        name="TestResult"
        component={TestResultScreen}
        options={{ drawerItemStyle: { display: 'none' } }}
      />
    </Drawer.Navigator>
  );
}

/* =============== ROOT APP (SPLASH + WELCOME + MAIN) =============== */
export default function App() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isFirstLaunch, setIsFirstLaunch] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [flag] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          sleep(SPLASH_MIN_MS),
        ]);

        if (!cancelled) {
          setIsFirstLaunch(flag !== '1');
        }
      } catch (e) {
        if (!cancelled) {
          setIsFirstLaunch(true);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const acceptRegulations = async (navigation) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, '1');
    } finally {
      setIsFirstLaunch(false);
      navigation.replace('Main');
    }
  };

  return (
    <SafeAreaProvider>
      {isLoading ? (
        <SplashScreen />
      ) : (
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {isFirstLaunch ? (
              <Stack.Screen name="Welcome">
                {(props) => (
                  <WelcomeScreen
                    {...props}
                    onAccept={() => acceptRegulations(props.navigation)}
                  />
                )}
              </Stack.Screen>
            ) : null}

            <Stack.Screen name="Main" component={MainDrawerNavigator} />
          </Stack.Navigator>
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

/* =============== STYLE =============== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f6f6',
  },
  screen: {
    flex: 1,
  },

  /* --- Splash --- */
  splashContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashLogo: {
    width: 140,
    height: 140,
  },
  splashTitle: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: 'bold',
  },

  /* --- Header --- */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    backgroundColor: '#fff',
  },
  menuButton: {
    width: 38,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  menuButtonText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerRightSpacer: {
    width: 38,
  },

  /* --- Home content --- */
  content: {
    padding: 12,
    paddingBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardTags: {
    fontSize: 12,
    color: '#0077cc',
    marginBottom: 4,
  },
  cardText: {
    fontSize: 12,
    color: '#555',
  },

  footerBar: {
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#fff',
  },
  footerInner: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    marginBottom: 4,
  },
  footerButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
  },

  /* --- Welcome --- */
  welcomeHeader: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  welcomeSubtitle: {
    marginTop: 6,
    color: '#555',
    fontSize: 12,
  },
  welcomeContent: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  welcomeText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#222',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 6,
  },
  welcomeFooterBar: {
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingHorizontal: 14,
    paddingTop: 10,
    backgroundColor: '#fff',
  },
  welcomeButton: {
    backgroundColor: '#111',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  welcomeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },

  /* --- Test --- */
  testInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  progressBarOuter: {
    height: 10,
    marginHorizontal: 14,
    borderRadius: 6,
    backgroundColor: '#ddd',
    overflow: 'hidden',
  },
  progressBarInner: {
    height: '100%',
    backgroundColor: '#f1c40f',
  },
  testScroll: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
  },
  questionText: {
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  answersContainer: {
    marginTop: 8,
  },
  answerButton: {
    borderWidth: 1,
    borderColor: '#999',
    paddingVertical: 11,
    marginBottom: 10,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  answerText: {
    fontSize: 13,
  },
  statusText: {
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  answerCorrect: {
    borderColor: 'green',
    borderWidth: 2,
  },
  answerWrong: {
    borderColor: 'red',
    borderWidth: 2,
  },
  bottomBar: {
    paddingHorizontal: 14,
    paddingTop: 8,
    backgroundColor: '#f6f6f6',
  },
  nextButton: {
    backgroundColor: '#111',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.4,
  },
  nextButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },

  /* --- Results --- */
  table: {
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    borderRadius: 6,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableHeaderRow: {
    backgroundColor: '#e0e0e0',
  },
  tableCell: {
    flex: 1,
    padding: 8,
    borderRightWidth: 1,
    borderRightColor: '#ccc',
    fontSize: 12,
  },
  tableHeaderCell: {
    fontWeight: 'bold',
  },

  /* --- Result Screen --- */
  resultBox: {
    margin: 12,
    padding: 14,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  resultMeta: {
    color: '#555',
    marginTop: 4,
    fontSize: 12,
  },
  resultScore: {
    marginTop: 14,
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  /* --- Drawer --- */
  drawerContainer: {
    flex: 1,
    backgroundColor: '#b3b3b3',
  },
  drawerTop: {
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#999',
    alignItems: 'center',
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  drawerImagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#d8d8d8',
    marginBottom: 18,
    borderRadius: 6,
  },
  drawerBottom: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#999',
  },
  drawerButton: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 11,
    marginBottom: 10,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#888',
    width: '100%',
  },
  drawerButtonText: {
    fontSize: 13,
  },
});

