
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'react-native-web';

export default function App() {
  const [viagem, setViagem] = useState('');
  const [viagens, setViagens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarViagens();
  }, []);

  const carregarViagens = async () => {
    try {
      const viagensSalvas = await AsyncStorage.getItem('viagens');
      if (viagensSalvas) {
        setViagens(JSON.parse(viagensSalvas));
      }
    } catch (e) {
      alert('Erro ao carregar viagens');
    }
    setCarregando(false);
  };

  const salvarViagens = async (novasViagens) => {
    await AsyncStorage.setItem('viagens', JSON.stringify(novasViagens));
  };

  const adicionarViagem = async () => {
    if (viagem.trim() === '') {
      alert('Digite o destino da viagem!');
      return;
    }
    const novasViagens = [...viagens, { id: Date.now().toString(), destino: viagem, concluido: false }];
    setViagens(novasViagens);
    setViagem('');
    await salvarViagens(novasViagens);
  };

  const removerViagem = async (id) => {
    const novasViagens = viagens.filter(v => v.id !== id);
    setViagens(novasViagens);
    await salvarViagens(novasViagens);
  };

  const limparTudo = async () => {
    setViagens([]);
    await AsyncStorage.removeItem('viagens');
  };

  const marcarConcluida = async (id) => {
    const novasViagens = viagens.map(v =>
      v.id === id ? { ...v, concluido: !v.concluido } : v
    );
    setViagens(novasViagens);
    await salvarViagens(novasViagens);
  };

  const renderViagem = ({ item }) => (
    <View style={styles.viagemItem}>
      <Text style={[styles.viagemTexto, item.concluido && styles.viagemTextoConcluida]}>{item.destino}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => marcarConcluida(item.id)} style={styles.concluirBtn}>
          <Text style={{ color: item.concluido ? '#fff' : '#fff', fontWeight: 'bold' }}>{item.concluido ? '✓' : '✓'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => removerViagem(item.id)} style={styles.removerBtn}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <StatusBar barStyle="light-content" backgroundColor="#2196F3" />
        <View style={styles.card}>
          <Text style={styles.title}>Além do Mapa Viagens✈️🌎</Text>
          <Text style={styles.subtitle}>Monte sua lista de destinos dos sonhos!</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite o destino da viagem"
            value={viagem}
            onChangeText={setViagem}
            placeholderTextColor="#aaa"
          />
          <View style={styles.buttonContainer}>
            <Button title="Adicionar" color="#006691" onPress={adicionarViagem} />
          </View>
          <View style={{ flex: 1, width: '100%', marginTop: 20, maxHeight: 300 }}>
            <FlatList
              data={viagens}
              keyExtractor={item => item.id}
              renderItem={renderViagem}
              ListEmptyComponent={
                !carregando && (
                  <Text style={styles.emptyMsg}>Nenhum destino cadastrado. Que tal planejar sua próxima viagem?</Text>
                )
              }
              contentContainerStyle={{ flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
            />
          </View>
          {viagens.length > 0 && (
            <TouchableOpacity style={styles.limparTudoBtn} onPress={limparTudo}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Limpar Tudo</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#94e7ff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#94e7ff',
    minHeight: '100%',
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#006691',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#006691',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#90CAF9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#E3F2FD',
    color: '#006691',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  viagemItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#90CAF9',
  },
  concluirBtn: {
    backgroundColor: '#4CAF50',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginRight: 10,
  },
  viagemTexto: {
    fontSize: 16,
    color: '#1976D2',
    flex: 1,
  },
  viagemTextoConcluida: {
    textDecorationLine: 'line-through',
    color: '#888',
    fontStyle: 'italic',
  },
  removerBtn: {
    backgroundColor: '#a80b00ff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginLeft: 10,
  },
  limparTudoBtn: {
    backgroundColor: '#2499c7',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'center',
  },
  emptyMsg: {
    color: '#5d9999ff',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});
