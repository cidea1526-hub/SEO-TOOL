import React, { useState } from 'react';
import { Search, Copy, Check, Loader2, Hash, FileText, Image } from 'lucide-react';

function SEOContentGenerator() {
  const [domain, setDomain] = useState('');
  const [country, setCountry] = useState('عام');
  const [keywords, setKeywords] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [contentType, setContentType] = useState('مدونة');
  const [wordCount, setWordCount] = useState('1000');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imagePrompts, setImagePrompts] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copiedContent, setCopiedContent] = useState(false);

  const countries = [
    'عام', 'السعودية', 'الإمارات', 'مصر', 'الكويت', 'قطر', 
    'البحرين', 'عمان', 'الأردن', 'لبنان', 'فلسطين', 'العراق',
    'سوريا', 'اليمن', 'المغرب', 'الجزائر', 'تونس', 'ليبيا'
  ];

  const contentTypes = ['مدونة', 'فيسبوك', 'تيك توك', 'انستجرام'];

  const handleSearch = async () => {
    if (!domain.trim()) return;
    
    setIsSearching(true);
    setKeywords([]);
    
    try {
      const countryQuery = country !== 'عام' ? ` ${country}` : '';
      const searchQuery = `${domain}${countryQuery} كلمات مفتاحية SEO`;
      
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `استخرج 20-30 كلمة مفتاحية SEO شائعة ومهمة لمجال "${domain}"${countryQuery}. 
            أعطني فقط الكلمات المفتاحية في شكل قائمة JSON بدون أي نص إضافي:
            ["كلمة1", "كلمة2", "كلمة3", ...]
            يجب أن تكون الكلمات باللغة العربية ومرتبطة بالمجال مباشرة.`
          }],
          tools: [{
            type: 'web_search_20250305',
            name: 'web_search'
          }]
        })
      });

      const data = await response.json();
      let keywordsText = '';
      
      if (data.content) {
        for (const item of data.content) {
          if (item.type === 'text') {
            keywordsText += item.text;
          }
        }
      }

      const jsonMatch = keywordsText.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        const extractedKeywords = JSON.parse(jsonMatch[0]);
        setKeywords(extractedKeywords);
      } else {
        setKeywords([
          `${domain}`, `خدمات ${domain}`, `أفضل ${domain}`,
          `${domain} عبر الإنترنت`, `${domain} احترافي`, `شركة ${domain}`,
          `${domain} رخيص`, `${domain} جودة عالية`, `${domain} سريع`,
          `${domain} موثوق`, `حلول ${domain}`, `استشارات ${domain}`
        ]);
      }
    } catch (error) {
      console.error('Error:', error);
      setKeywords([
        `${domain}`, `خدمات ${domain}`, `أفضل ${domain}`,
        `${domain} عبر الإنترنت`, `${domain} احترافي`
      ]);
    }
    
    setIsSearching(false);
  };

  const generateContent = async () => {
    if (keywords.length === 0) return;
    
    setIsGenerating(true);
    setGeneratedContent('');
    setImagePrompts([]);
    
    try {
      const keywordsList = keywords.join('، ');
      let prompt = '';
      
      if (contentType === 'مدونة') {
        prompt = `اكتب مقالة مدونة احترافية من ${wordCount} كلمة عن "${domain}".
        استخدم هذه الكلمات المفتاحية بشكل طبيعي في المحتوى: ${keywordsList}
        يجب أن تكون المقالة منسقة مع عناوين رئيسية وفرعية وفقرات واضحة.
        اجعلها غنية بالمعلومات ومحسنة لمحركات البحث.`;
      } else {
        const platform = contentType === 'فيسبوك' ? 'Facebook' : 
                        contentType === 'تيك توك' ? 'TikTok' : 'Instagram';
        prompt = `اكتب منشور إعلاني احترافي لمنصة ${contentType} عن "${domain}".
        استخدم هذه الكلمات المفتاحية: ${keywordsList}
        يجب أن يكون المحتوى جذاباً ومختصراً (100-200 كلمة).
        أضف 10-15 هاشتاج مناسب في نهاية المنشور مرتبط بالمجال.
        اجعل النص مشجعاً للتفاعل والمشاركة.`;
      }

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: prompt
          }]
        })
      });

      const data = await response.json();
      let content = '';
      
      if (data.content) {
        for (const item of data.content) {
          if (item.type === 'text') {
            content += item.text;
          }
        }
      }
      
      setGeneratedContent(content);

      const promptResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `بناءً على هذا المحتوى عن "${domain}"، أنشئ 5 برومبتات لتوليد صور احترافية باللغة الإنجليزية.
            كل برومبت يجب أن يكون وصفاً تفصيلياً لصورة مختلفة تناسب المحتوى.
            أعطني فقط البرومبتات في شكل JSON بدون أي نص إضافي:
            ["prompt1", "prompt2", "prompt3", "prompt4", "prompt5"]`
          }]
        })
      });

      const promptData = await promptResponse.json();
      let promptsText = '';
      
      if (promptData.content) {
        for (const item of promptData.content) {
          if (item.type === 'text') {
            promptsText += item.text;
          }
        }
      }

      const promptsMatch = promptsText.match(/\[[\s\S]*?\]/);
      if (promptsMatch) {
        const prompts = JSON.parse(promptsMatch[0]);
        setImagePrompts(prompts);
      } else {
        setImagePrompts([
          `Professional ${domain} service illustration, modern design, high quality, detailed`,
          `${domain} concept art, vibrant colors, clean background, photorealistic`,
          `Abstract ${domain} visualization, minimalist style, elegant composition`,
          `${domain} infographic design, clear layout, professional typography`,
          `${domain} hero image, inspiring atmosphere, premium quality`
        ]);
      }
      
    } catch (error) {
      console.error('Error:', error);
      setGeneratedContent('حدث خطأ في توليد المحتوى. يرجى المحاولة مرة أخرى.');
    }
    
    setIsGenerating(false);
  };

  const copyToClipboard = (text, index = null) => {
    navigator.clipboard.writeText(text);
    if (index !== null) {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } else {
      setCopiedContent(true);
      setTimeout(() => setCopiedContent(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            أداة البحث عن كلمات SEO وإنشاء المحتوى
          </h1>
          <p className="text-gray-600">أداة شاملة لاستخراج الكلمات المفتاحية وإنشاء محتوى احترافي</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Search className="text-purple-600" size={28} />
            البحث عن الكلمات المفتاحية
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المجال أو الخدمة
              </label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="مثال: تصميم مواقع، تسويق إلكتروني، برمجة تطبيقات..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الدولة
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleSearch}
            disabled={isSearching || !domain.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSearching ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                جاري البحث...
              </>
            ) : (
              <>
                <Search size={20} />
                البحث عن الكلمات المفتاحية
              </>
            )}
          </button>
        </div>

        {keywords.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Hash className="text-blue-600" size={28} />
              الكلمات المفتاحية ({keywords.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 rounded-full text-sm font-medium"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {keywords.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FileText className="text-green-600" size={28} />
              إنشاء المحتوى
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  نوع المحتوى
                </label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition"
                >
                  {contentTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              {contentType === 'مدونة' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    عدد الكلمات
                  </label>
                  <select
                    value={wordCount}
                    onChange={(e) => setWordCount(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none transition"
                  >
                    <option value="500">500 كلمة</option>
                    <option value="1000">1000 كلمة</option>
                    <option value="1500">1500 كلمة</option>
                    <option value="2000">2000 كلمة</option>
                    <option value="3000">3000 كلمة</option>
                  </select>
                </div>
              )}
            </div>

            <button
              onClick={generateContent}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-green-600 to-teal-600 text-white py-3 rounded-xl font-semibold hover:from-green-700 hover:to-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  جاري إنشاء المحتوى...
                </>
              ) : (
                <>
                  <FileText size={20} />
                  إنشاء المحتوى
                </>
              )}
            </button>

            {generatedContent && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-800">المحتوى المُنشأ</h3>
                  <button
                    onClick={() => copyToClipboard(generatedContent)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                  >
                    {copiedContent ? (
                      <>
                        <Check size={18} className="text-green-600" />
                        <span className="text-sm text-green-600">تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy size={18} />
                        <span className="text-sm">نسخ</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border-2 border-gray-200 max-h-96 overflow-y-auto whitespace-pre-wrap">
                  {generatedContent}
                </div>
              </div>
            )}
          </div>
        )}

        {imagePrompts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Image className="text-pink-600" size={28} />
              برومبتات الصور
            </h2>
            
            <div className="space-y-4">
              {imagePrompts.map((prompt, index) => (
                <div key={index} className="bg-gradient-to-r from-pink-50 to-purple-50 p-4 rounded-xl border-2 border-pink-200">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        برومبت {index + 1}
                      </h3>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {prompt}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(prompt, index)}
                      className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-gray-50 rounded-lg transition border border-gray-200 flex-shrink-0"
                    >
                      {copiedIndex === index ? (
                        <>
                          <Check size={18} className="text-green-600" />
                          <span className="text-sm text-green-600">تم</span>
                        </>
                      ) : (
                        <>
                          <Copy size={18} />
                          <span className="text-sm">نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// تشغيل التطبيق
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<SEOContentGenerator />);