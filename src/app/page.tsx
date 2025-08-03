"use client"; // これを追加

import { useState, FormEvent } from 'react';
import Head from 'next/head';

interface WeatherData {
  name: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  weather: {
    description: string;
    icon: string;
  }[];
  wind: {
    speed: number;
  };
}

export default function Home() {
  const [city, setCity] = useState<string>('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

  const fetchWeather = async (e: FormEvent) => {
    e.preventDefault(); // フォームのデフォルトの送信を防ぐ
    setLoading(true);
    setError(null);
    setWeather(null); // 前の検索結果をクリア

    if (!city) {
      setError('都市名を入力してください。');
      setLoading(false);
      return;
    }

    if (!API_KEY) {
      setError('APIキーが設定されていません。`.env.local` を確認してください。');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}&lang=ja`
      );

      if (!response.ok) {
        // HTTPエラーレスポンスの場合
        const errorData = await response.json();
        if (response.status === 404) {
          setError('指定された都市は見つかりませんでした。');
        } else {
          setError(`天気情報の取得に失敗しました: ${errorData.message || response.statusText}`);
        }
        return;
      }

      const data: WeatherData = await response.json();
      setWeather(data);
    } catch (err) {
      console.error('天気情報の取得中にエラーが発生しました:', err);
      setError('天気情報の取得中にエラーが発生しました。ネットワーク接続を確認してください。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '600px', margin: 'auto' }}>
      <Head>
        <title>シンプルな天気予報アプリ</title>
        <meta name="description" content="Next.jsで作るシンプルな天気予報アプリ" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <h1>天気予報</h1>

      <form onSubmit={fetchWeather} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="都市名を入力 (例: Tokyo)"
          style={{ padding: '8px', marginRight: '10px', width: '200px' }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ padding: '8px 15px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
        >
          {loading ? '検索中...' : '検索'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {weather && (
        <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
          <h2>{weather.name} の天気</h2>
          <p>
            現在の気温: **{weather.main.temp}°C**
            {weather.weather[0] && (
              <img
                src={`http://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
                style={{ verticalAlign: 'middle', marginLeft: '10px' }}
              />
            )}
          </p>
          <p>体感温度: {weather.main.feels_like}°C</p>
          <p>
            天気: {weather.weather[0] ? weather.weather[0].description : '不明'}
          </p>
          <p>
            最高気温: {weather.main.temp_max}°C / 最低気温: {weather.main.temp_min}°C
          </p>
          <p>湿度: {weather.main.humidity}%</p>
          <p>風速: {weather.wind.speed} m/s</p>
        </div>
      )}
    </div>
  );
}