import { useState, useEffect } from 'react';
import bridge from '@vkontakte/vk-bridge';
import { 
  ConfigProvider, AppRoot, SplitLayout, SplitCol, 
  View, Panel, PanelHeader, Button, Div, Text, Input
} from '@vkontakte/vkui';
import '@vkontakte/vkui/dist/vkui.css';

const PREFIXES = ['Night', 'Cyber', 'Neo', 'Dark', 'Shadow', 'Ghost', 'Star', 'Phoenix', 'Void', 'Thunder'];
const SUFFIXES = ['Wolf', 'Phantom', 'Strike', 'Hawk', 'Ninja', 'Wolf', 'Blade', 'Fox', 'Storm', 'Edge'];

function generateNickname(name: string): string {
  const prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
  const suffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
  const hasName = name.trim().length > 0;
  return hasName ? `${prefix}${name.charAt(0).toUpperCase()}${suffix}` : `${prefix}${suffix}`;
}

function App() {
  const [view, setView] = useState<'home' | 'result'>('home');
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [scheme, setScheme] = useState<'light'|'dark'>('light');

  useEffect(() => {
    bridge.send('VKWebAppInit');
    bridge.subscribe((e) => {
      if (e.detail.type === 'VKWebAppUpdateConfig') {
        const s = e.detail.data?.scheme;
        setScheme(s === 'space_gray' || s === 'vkcom_dark' ? 'dark' : 'light');
      }
    });
  }, []);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setNickname(generateNickname(name));
      setView('result');
      setIsGenerating(false);
    }, 1200);
  };

  const handleShare = async () => {
    const text = `🌙 Мой секретный ник: ${nickname}\nСгенерируй свой: https://vk.com/app5449...`;
    try {
      await bridge.send('VKWebAppShowWallPostBox', { message: text });
    } catch {}
  };

  return (
    <ConfigProvider colorScheme={scheme}>
      <AppRoot>
        <SplitLayout>
          <SplitCol>
            <View activePanel={view}>
              <Panel id="home">
                <PanelHeader>Секретный Никнейм</PanelHeader>
                <Div style={{ padding: '20px' }}>
                  <Text style={{ fontSize: '64px', display: 'block', textAlign: 'center', marginBottom: '20px' }}>🌙</Text>
                  <Text style={{ fontSize: '20px', fontWeight: 'bold', textAlign: 'center', marginBottom: '8px' }}>Секретный Никнейм</Text>
                  <Text style={{ color: '#666', textAlign: 'center', marginBottom: '24px' }}>Получи крутой ник в стиле киберпанк!</Text>
                  
                  <Div>
                    <Input 
                      placeholder="Твоё имя (или оставь пустым)" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={{ marginBottom: '16px' }}
                    />
                    <Button size="l" onClick={handleGenerate} disabled={isGenerating} stretched>
                      {isGenerating ? 'Генерируем...' : 'Сгенерировать'}
                    </Button>
                  </Div>
                </Div>
              </Panel>

              <Panel id="result">
                <PanelHeader>Твой ник</PanelHeader>
                <Div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <Text style={{ fontSize: '48px', fontWeight: 'bold', display: 'block', marginBottom: '8px', color: '#5181B8' }}>{nickname}</Text>
                  <Text style={{ fontSize: '14px', color: '#666', marginBottom: '32px' }}>твой секретный никнейм</Text>
                  
                  <Button size="l" onClick={handleShare} style={{ marginBottom: '12px' }}>Поделиться</Button>
                  <br />
                  <Button onClick={() => { setNickname(''); setView('home'); }}>Ещё раз</Button>
                </Div>
              </Panel>
            </View>
          </SplitCol>
        </SplitLayout>
      </AppRoot>
    </ConfigProvider>
  );
}

export default App;
