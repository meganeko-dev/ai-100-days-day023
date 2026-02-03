import React, { useState, useEffect } from 'react';
import { Sun, Cloud, CloudRain, Wind, Droplets, Thermometer, Umbrella, Navigation, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

const API_KEY = '8647096c2d0706121dfde87a48c60f12';

const App = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
    // 天気を取得する共通関数
    const fetchWeather = async (lat, lon, cityName = "") => {
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ja`
        );
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.message);

        const current = data.list[0];
        setWeather({
          city: cityName || data.city.name,
          temp: Math.round(current.main.temp),
          description: current.weather[0].description,
          humidity: current.main.humidity,
          wind: current.wind.speed,
          forecast: data.list.slice(0, 6).map(item => ({
            time: item.dt_txt.split(' ')[1].slice(0, 5),
            temp: Math.round(item.main.temp),
          }))
        });
      } catch (err) {
        console.error("API Error:", err);
        // エラー時はデモデータを表示して画面を出す
        setWeather({ city: "Fukuoka (Offline)", temp: 15, description: "晴れ", humidity: 40, wind: 2, forecast: [] });
      } finally {
        setLoading(false);
      }
    };

    // 位置情報取得を試みる
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        (err) => {
          console.warn("位置情報が利用できません。デフォルト設定で起動します。");
          fetchWeather(33.5902, 130.4017, "Fukuoka"); // 失敗時は福岡
        },
        { timeout: 3000 } // 3秒待ってダメなら諦める
      );
    } else {
      fetchWeather(33.5902, 130.4017, "Fukuoka");
    }
  }, []);

  if (loading) return (
    <div className="h-screen bg-slate-900 flex items-center justify-center text-white">
      <Loader2 className="animate-spin mr-2" /> Loading local weather...
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* メイン：現在の天気 */}
        <div className="md:col-span-1 bg-white/20 backdrop-blur-xl rounded-3xl p-8 flex flex-col items-center border border-white/20 shadow-2xl">
          <div className="flex items-center gap-2 mb-6 bg-black/20 px-4 py-1 rounded-full text-xs">
            <Navigation size={12} />
            <span>{weather.city}</span>
          </div>
          <Sun size={100} className="text-yellow-300 mb-4 drop-shadow-[0_0_15px_rgba(253,224,71,0.5)]" />
          <div className="text-8xl font-black">{weather.temp}°</div>
          <div className="text-xl font-medium mt-2">{weather.description}</div>
        </div>

        {/* サブ：詳細とグラフ */}
        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/10 p-4 rounded-2xl flex flex-col items-center border border-white/5">
              <Droplets className="mb-1 text-blue-200" size={20} />
              <div className="text-[10px] opacity-60 uppercase">Humidity</div>
              <div className="font-bold">{weather.humidity}%</div>
            </div>
            <div className="bg-white/10 p-4 rounded-2xl flex flex-col items-center border border-white/5">
              <Wind className="mb-1 text-slate-200" size={20} />
              <div className="text-[10px] opacity-60 uppercase">Wind</div>
              <div className="font-bold">{weather.wind}m/s</div>
            </div>
            <div className="bg-white/10 p-4 rounded-2xl flex flex-col items-center border border-white/5">
              <Umbrella className="mb-1 text-pink-200" size={20} />
              <div className="text-[10px] opacity-60 uppercase">Advice</div>
              <div className="font-bold text-[10px] text-center">傘を持とう</div>
            </div>
          </div>

          {/* 実データに基づくグラフ */}
          <div className="bg-black/20 backdrop-blur-md p-6 rounded-3xl border border-white/10 h-64 shadow-inner">
            <h3 className="text-[10px] font-bold mb-4 opacity-50 uppercase tracking-tighter">Next 18 Hours Forecast</h3>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weather.forecast}>
                <XAxis dataKey="time" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000000aa', border: 'none', borderRadius: '10px', fontSize: '10px' }}
                />
                <Line type="step" dataKey="temp" stroke="#fff" strokeWidth={2} dot={{ r: 3, fill: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;