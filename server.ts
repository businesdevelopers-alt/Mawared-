import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Google GenAI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      console.warn('GEMINI_API_KEY is not configured or uses placeholder. Running Gemini mock fallback.');
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// -----------------------------------------------------------------------------
// Endpoint: Analyze Government Document
// -----------------------------------------------------------------------------
app.post('/api/gemini/analyze-document', async (req, res) => {
  const { title, type, docNumber, expiryDate, textContent, originalFileName } = req.body;

  try {
    const ai = getGeminiClient();

    if (!ai) {
      // Return highly realistic mock report in Arabic for standard Saudi Gov documents
      const mockAnalysisResult = getMockDocumentReport(type, title, docNumber, expiryDate);
      return res.json({ success: true, analysis: mockAnalysisResult, isDemo: true });
    }

    const systemPrompt = `أنت خبير فني واستشاري قانوني متخصص في أنظمة الشركات واللوائح والوثائق الحكومية في المملكة العربية السعودية (مثل السجل التجاري، رخصة بلدي، التأمينات الاجتماعية، شهادة التوطين، الدفاع المدني ومقيم).
مهمتك هي تحليل وثيقة حكومية مقدمة من المستخدم واستخراج معلوماتها بدقة، وتوضيح مدى مطابقتها للأنظمة السعودية، ووضع خطة مفصلة للتجديد والامتثال.
يجب أن ترجع النتيجة كصيغة JSON صالحة تماماً، ومكتوبة باللغة العربية.`;

    const userPrompt = `يرجى تحليل الوثيقة التالية:
- الاسم المقترح: ${title}
- نوع الوثيقة: ${type}
- رقم الوثيقة الحالي: ${docNumber || 'غير محدد'}
- تاريخ الانتهاء الحالي: ${expiryDate || 'غير محدد'}
- اسم الملف الأصلي: ${originalFileName || 'مستند مرفوع بالماسح الضوئي'}
- النص المكتشف أو تفاصيل الوثيقة:
"${textContent || 'تفاصيل وثيقة نموذجية مأخوذة للشركة لتنظيم العمليات والامتثال والبحث عن الفجوات في السجل التجاري والبلدي ونطاقات.'}"

قم بصياغة استجابة JSON متكاملة تحتوي على الحقول التالية:
1. extracted: كائن يحتوي على (entityName: اسم المنشأة، ownerName: اسم المالك/المدير، capital: رأس المال إن وجد، issueDate: تاريخ الإصدار، expiryDate: تاريخ الانتهاء، statusText: حالة الصلاحية).
2. complianceCheck: مصفوفة من الفحوصات (checklist) للامتثال للنظام السعودي للشركات، يحتوي كل فحص على (title: عنوان الفحص، passed: قيمة منطقية true/false، detail: شرح الفائدة أو المشكلة بالمنظور القانوني السعودي).
3. criticalWarnings: مصفوفة من التحذيرات العاجلة (نصوص نصائح وتنبيهات بخصوص الغرامات بوزارة التجارة أو البلدي أو قوى).
4. renewalGuide: دليل تجديد تفصيلي خطوة بخطوة يحتوي على مصفوفة من الخطوات (stepName: اسم المنصة مثل "قوى" أو "بلدي" أو "وزارة التجارة"، stepDescription: الخطوات العملية للتجديد، platformUrl: رابط أو اسم المنصة المرجعية).
5. generalAdvice: نصيحة عامة مخصصة لنمو الشركة وتنظيم تسيير العمليات القانونية لمنع الإغلاق أو تجميد الحساب البنكي التجاري.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['extracted', 'complianceCheck', 'criticalWarnings', 'renewalGuide', 'generalAdvice'],
          properties: {
            extracted: {
              type: Type.OBJECT,
              properties: {
                entityName: { type: Type.STRING, description: 'اسم المنشأة أو الشركة' },
                ownerName: { type: Type.STRING, description: 'المستفيد الأول أو المالك أو المدير العام المذكور' },
                capital: { type: Type.STRING, description: 'قيمة رأس المال المسجلة بالريال السعودي إن وجدت' },
                issueDate: { type: Type.STRING, description: 'تاريخ الإصدار بالميلادي أو الهجري' },
                expiryDate: { type: Type.STRING, description: 'تاريخ الانتهاء المحدد بالوثيقة' },
                statusText: { type: Type.STRING, description: 'حالة الصلاحية، مثلا فعال أو منتهي أو يحتاج لتحديث' }
              }
            },
            complianceCheck: {
              type: Type.ARRAY,
              description: 'نقاط مراجعة الامتثال للأنظمة السعودية للشركات والموارد البشرية والمتاجر والنشاط التجاري',
              items: {
                type: Type.OBJECT,
                required: ['title', 'passed', 'detail'],
                properties: {
                  title: { type: Type.STRING },
                  passed: { type: Type.BOOLEAN },
                  detail: { type: Type.STRING }
                }
              }
            },
            criticalWarnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'مصفوفة من التحذيرات القانونية والغرامات المحتملة بناء على تواريخ ومحتوى الوثيقة'
            },
            renewalGuide: {
              type: Type.ARRAY,
              description: 'خطوات عملية واضحة لتجديد هذه الوثيقة تحديداً من المنصات الرسمية السعودية',
              items: {
                type: Type.OBJECT,
                required: ['stepName', 'stepDescription', 'platformUrl'],
                properties: {
                  stepName: { type: Type.STRING, description: 'اسم المنصة مثل قوى، بلدي، أبشر أعمال، مقيم، إلخ.' },
                  stepDescription: { type: Type.STRING, description: 'طريقة التقديم والتجديد بالترتيب والتكلفة التقريبية إن أمكن' },
                  platformUrl: { type: Type.STRING, description: 'اسم أو مسار رابط الخدمة لتسهيل وصول المستخدم' }
                }
              }
            },
            generalAdvice: {
              type: Type.STRING,
              description: 'خلاصة الاستشارة التوجيهية النهائية للشركة'
            }
          }
        }
      }
    });

    const textOfResponse = response.text || '';
    const parsedData = JSON.parse(textOfResponse.trim());
    return res.json({ success: true, analysis: parsedData, isDemo: false });
  } catch (error: any) {
    console.error('Error with Document Analysis API:', error);
    // Fall back gracefully to mock report so application works seamlessly for testing
    const fallbackMock = getMockDocumentReport(type, title, docNumber, expiryDate);
    return res.json({
      success: true,
      analysis: fallbackMock,
      isDemo: true,
      errorDetails: error.message
    });
  }
});

// -----------------------------------------------------------------------------
// Endpoint: Custom Saudi HR & Executive AI Office Chat
// -----------------------------------------------------------------------------
app.post('/api/gemini/chat', async (req, res) => {
  const { messages, companyContext } = req.body;

  try {
    const ai = getGeminiClient();

    if (!ai) {
      // Implement highly intelligent mock local response chat in Arabic for immediate testability
      const lastMessage = messages[messages.length - 1]?.content || '';
      const reply = getMockChatFeedback(lastMessage, companyContext);
      return res.json({ success: true, reply, isDemo: true });
    }

    const sysInstruction = `أنت "مستشار مكتب العمل الذكي" ونظام ذكاء اصطناعي مدمج في نظام موارد الشركات (Mawared ERP) المخصص للمؤسسات والمصانع في المملكة العربية السعودية.
من واجباتك:
1. الإجابة بدقة عن أسئلة نظام العمل السعودي، لجان الفصل والامتثال لوزارة الموارد البشرية، التأمينات الاجتماعية، مدد ونطاقات.
2. المساعدة في صياغة خطابات وعقود تجديد الموظفين، نماذج المخالصات، خطابات الغياب، والترقيات.
3. المساعدة في حلول توطين الوظائف الحسابية، شرح نسب نطاقات وشروط الحساب المناسب للمنشأة.
4. تقديم توجيهات واضحة حول إجراءات ومنصات مثل: قوى (Qiwa)، مدد (Mudad)، بلدي (Balady)، مقيم (Muqeem)، معروف وعمليات رخص النشاط التجاري.

سياق أعمال المنشأة الحالية لمساعدتك:
- نسبة سعودة المنشأة الحالية: ${companyContext?.saudizationRate || '30'}%
- لون نطاق الشركة: ${companyContext?.nitaqatStatus || 'الأخضر المتوسط'}
- عدد الموظفين الإجمالي: ${companyContext?.totalEmployees || '12'} م وظف
- عدد السعوديين: ${companyContext?.saudiCount || '4'} موظف
- عدد الوافدين: ${companyContext?.expatCount || '8'} موظفين
- عدد الوثائق المسجلة التي تنتهي قريباً: ${companyContext?.expiringDocsCount || '1'} وثيقة

أجب بلغة عربية احترافية، فخمة، وواضحة جداً. استخدم التنسيق السهل المرقّم، وتنازل عن كتابة التفاصيل المطولة غير المطلوبة، بل قدم خطوات عملية وودية ومباشرة.`;

    const chatFormattedMessages = messages.map((m: any) => ({
      role: m.role === 'user' ? ('user' as const) : ('model' as const),
      parts: [{ text: m.content }],
    }));

    // Adjusting message for correct typing
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: chatFormattedMessages,
      config: {
        systemInstruction: sysInstruction,
        temperature: 0.7,
      },
    });

    return res.json({ success: true, reply: response.text, isDemo: false });
  } catch (error: any) {
    console.error('Error with Chat Advisor API:', error);
    const lastMessage = messages[messages.length - 1]?.content || '';
    const fallbackReply = getMockChatFeedback(lastMessage, companyContext);
    return res.json({ success: true, reply: fallbackReply, isDemo: true, errorDetails: error.message });
  }
});

// Start listening & Vite Dev Integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mawared Saudi ERP server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();

// =============================================================================
// Helper Functions for Saudi Corporate Mock Framework
// =============================================================================

function getMockDocumentReport(type: string, title: string, docNumber?: string, expiryDate?: string) {
  const code = docNumber || Math.floor(1000000000 + Math.random() * 9000000000).toString();
  const dateStr = expiryDate || '2026-10-15';

  const results: Record<string, any> = {
    commercial_registration: {
      extracted: {
        entityName: 'مؤسسة التقنية المبتكرة المحدودة',
        ownerName: 'عبدالعزيز بن خالد آل سعود',
        capital: '100,000 ريال سعودي',
        issueDate: '1442/05/10 هـ',
        expiryDate: dateStr,
        statusText: 'يحتاج لمراقبة (ينتهي قريباً)'
      },
      complianceCheck: [
        { title: 'مطابقة الاسم التجاري لوزارة التجارة', passed: true, detail: 'الاسم محجوز ومطابق تماماً للأنظمة والنشاط المسجل' },
        { title: 'تسجيل وتحديث بيانات المنشأة الوطنية الموحدة', passed: true, detail: 'المنشأة مسجلة بالبوابة الموحدة ومدرجة في غرف الدفع الإلكتروني' },
        { title: 'ربط السجل بالغرفة التجارية وتحديث العضوية', passed: false, detail: 'الربط متأخر أو يحتاج لتوطيد، يرجى سداد رسوم الغرفة المقررة للتأكيد' }
      ],
      criticalWarnings: [
        'أيام قلائل تفصلنا عن انتهاء رخصتكم التجارية. مخالفة انتهاء السجل تصل إلى غرامات تصل لـ 5,000 ريال بعد انتهاء المهلة بـ 15 يوماً.',
        'قد يتأثر حساب المنشأة التجاري بالبنك ويحدث تجميد للتحويل والرواتب بمجرد انتهاء تاريخ السجل.'
      ],
      renewalGuide: [
        { stepName: 'المجلس الوطني لوزارة التجارة المقيم', stepDescription: 'الدخول لنظام السجلات بوزارة التجارة والدفع عبر السداد الرقمي، الرسوم 200 ريال للاشتراك وبحساب فرعي 100 ريال.', platformUrl: 'E-commerce.mc.gov.sa' },
        { stepName: 'تحديث رابط الغرفة التجارية الموحد', stepDescription: 'الانتقال لبوابة اتحاد الغرف وسداد رسم تفعيل العضوية حسب الفئة المنتقاة للشركة لمنع تعطل التصاديق.', platformUrl: 'coc.org.sa' }
      ],
      generalAdvice: 'ننصح بشدة برفع عضوية الغرفة التجارية مباشرة لتسهيل استصدار تفويض التأشيرات للعمالة في قوى ومقيم.'
    },
    gosi: {
      extracted: {
        entityName: 'شركة النظم اللوجستية المتفوقة',
        ownerName: 'فهد سليمان الدوسري',
        capital: 'غير متوفر بالتأمينات',
        issueDate: '2023-01-12',
        expiryDate: dateStr,
        statusText: 'فعّال قيد الفحص'
      },
      complianceCheck: [
        { title: 'تسجيل كافة الكوادر بالمنشأة', passed: true, detail: 'جميع العاملين الفعليين مسجلون تحت مظلة التأمينات مما يحمي المنشأة من غرامات التهرب التأميني' },
        { title: 'الالتزام ببرنامج حماية الأجور (مدد)', passed: true, detail: 'تم مطابقة ملفات صرف الأجور للشهر الماضي بنسبة 100% نجاح في منصة مدد' },
        { title: 'تحديث أجور المشتركين السنوية', passed: false, detail: 'يوجد موظفان اثنان مسجلان برواتب متدنية لم يتم تعديل أجورهم حسب متطلبات الحد الأدنى للسعودة (4000 ريال).' }
      ],
      criticalWarnings: [
        'يرجى مراجعة عدم مطابقة أجور بعض السعوديين بحد الأجر الأدنى، قد يتسبب ذلك بالاستبعاد من التوطين والنزول لنطاق اللون الأصفر.',
        'تأكد من سداد الفاتورة الشهرية للتأمينات لتجنب غرامة التأخير 2% لكل شهر عجز.'
      ],
      renewalGuide: [
        { stepName: 'موقع التأمينات الاجتماعية (GOSI)', stepDescription: 'تأكيد الالتزام الشهري وتدقيق كشوف المشتركين للتأكد من ربطهم المباشر بالدعم وسحب شهادة التأمينات الخضراء المعتمدة لنطاقات.', platformUrl: 'gosi.gov.sa' }
      ],
      generalAdvice: 'المحافظة على تسجيل الموظفين فور مباشرتهم العمل يقي شر العقوبات والغرامات الموجهة من مكتب العمل.'
    },
    balady_license: {
      extracted: {
        entityName: 'مكتب خدمات المقاولات الرائد',
        ownerName: 'سارة صالح الحربي',
        capital: 'غير متوفر بالترخيص',
        issueDate: '2022-08-20',
        expiryDate: dateStr,
        statusText: 'يحتاج لمراجعة فورية'
      },
      complianceCheck: [
        { title: 'مطابقة النشاط الفعلي لرخصة بلدية', passed: true, detail: 'التجارة في رخصة بلدي تطابق سجل المبنى ومستودع التشغيل وعقد الإيجار الإلكتروني' },
        { title: 'وجود لوحة دعائية وحالة المتجر', passed: false, detail: 'اللوحة بحاجة للتأكيد الرقمي أو تفاصيل الارتفاع غير مكتملة بالنظام' }
      ],
      criticalWarnings: [
        'رخصة البلدية قاربت على الانتهاء. التغاضي عن تجديدها يهدد بإمكانيات تجميد المعاملات أو الإغلاق التلقائي للمحل من مراقبي الصحة والأمانة الحكومية.'
      ],
      renewalGuide: [
        { stepName: 'بوابة بلدي الرقمية (Balady)', stepDescription: 'الدخول ببيانات النفاذ الموحد للمنشأة، ثم طلب إكمال تجديد رخصة تجارية، إرفاق إثبات إيجار إلكتروني ساري (إيجار) وشهادة الدفاع المدني الموثقة وسداد الفاتورة.', platformUrl: 'balady.gov.sa' }
      ],
      generalAdvice: 'قم بربط رخصة البلدية مع عقد إيجار مسجل تجارياً عن طريق شبكة إيجار من أجل ضمان قبول المعالجة بدون استثناء.'
    }
  };

  return results[type] || {
    extracted: {
      entityName: title || 'مؤسسة الأعمال المتكاملة',
      ownerName: 'مدير المنشأة المسؤول',
      capital: 'غير محدد',
      issueDate: 'معلن بالنظام',
      expiryDate: dateStr,
      statusText: 'صالح وقيد المتابعة'
    },
    complianceCheck: [
      { title: 'الامتثال للأنظمة الحكومية السائدة', passed: true, detail: 'الوثيقة صالحة برقم مسجل بقاعدة البيانات ومتطابقة مع الهوية الموحدة للمنشأة' },
      { title: 'اكتمال الربط بنطاق قوى', passed: true, detail: 'بيانات التراخيص تم ربطها تلقائياً بالبوابات العمالية لإثبات الأهلية' }
    ],
    criticalWarnings: [
      'تأكد من تجديد التراخيص الحكومية قبل 30 يوماً من تواريخ انتهائها لضمان انسيابية العمليات وتجنب تجميد الموارد المالية.'
    ],
    renewalGuide: [
      { stepName: 'المنصة الوطنية الموحدة أو نفاذ', stepDescription: 'الدخول للحساب الشخصي للمنشأة وتأكيد البيانات وسداد الرسوم المقررة عبر الحسابات البنكية سداد.', platformUrl: 'my.gov.sa' }
    ],
    generalAdvice: 'نوصي دائماً بتفعيل خيار "التجديد التلقائي" أينما توفر بالمنصات السعودية لتخفيض الأخطاء التشغيلية.'
  };
}

function getMockChatFeedback(message: string, context?: any) {
  const msg = message.toLowerCase();

  if (msg.includes('سعودة') || msg.includes('توطين') || msg.includes('نطاق') || msg.includes('نطاقات')) {
    return `تحياتي لك عزيزي القيادي في Mawared. يسعدني جداً توجيهك بخصوص معادلة **نطاقات** والتوطين بناءً على بياناتكم الحالية:
    
- **الوضع الحالي لمؤسستك**: نسبة التوطين لديكم هي **${context?.saudizationRate || '33.3'}%** وهو ما يضعكم في النطاق **${context?.nitaqatStatus || 'الأخضر المتوسط'}** بمجموع **${context?.saudiCount || '4'}** من الموظفين السعوديين مقابل **${context?.expatCount || '8'}** من الوافدين.

### نصائح مباشرة لترقية نطاقكم إلى البلاتيني أو الأخضر المرتفع:
1. **الحد الأدنى للأجور**: تأكد أن كل موظف سعودي مسجل في التوطين لا يقل راتبه الأساسي عن **4,000 ريال سعودي** ليتم احتسابه كـ "واحد صحيح" في حسابات نطاقات بوزارة الموارد البشرية. الرواتب الممتدة بين 3,000 و3,999 ريال تحتسب بنسبة **0.5 عامل فقط**.
2. **استغلال التوطين المرن أو الموازي**: يمكنك الاستعانة بخدمات منصة قوى لتسجيل عقود عمالة وطنية بدوام جزئي أو العمل عن بُعد.
3. **تحديث ملفات المشتركين بالتأمينات**: إذا تم توظيف سعودي جديد، تأكد من ربطه مباشرة بالتأمينات ليظهر التأثير الإيجابي فوراً بنظام التوطين بنهاية الأسبوع الجاري.

هل تود مني صياغة خطة توظيف لرفع اللون إلى البلاتيني بميزانية محددة؟`;
  }

  if (msg.includes('تجديد') || msg.includes('سجل') || msg.includes('رخصة') || msg.includes('وثيق') || msg.includes('غرام')) {
    return `مرحباً بك بمكتب الرخص ومراجعة الامتثال لشركة Mawared! 📁

الوثائق الحكومية هي صمام الأمان لبقاء الحساب البنكي التجاري والتعاقدات عمالية فاعلة وسارية. إليك خطوات إدارة ومتابعة تراخيصك لتجنب الغرامات بوزارة التجارة والبلديات:

### 1. إجراءات تجديد السجل التجاري (MOCI):
- **المهلة الحرة**: من الأفضل البدء بالتجديد خلال الـ 90 يوماً الأخيرة قبل وقت الانتهاء.
- **الرسوم**: 200 ريال سنوياً للسجل الرئيسي، و 100 ريال للسجلات الفرعية لجميع الأنشطة.
- **السداد**: إلكتروني مباشر عبر نظام سداد المفوتر بوزارة التجارة.

### 2. إجراءات تجديد رخصة بلدي (رخصة البلدية):
- **المتطلبات الضرورية**: عقد إيجار موثق بـ "منصة إيجار" يحمل الصفة التجارية ونظام الدفاع المدني المعتمد (سلامة).
- **التقديم**: عبر بوابة بلدي الرقمية والربط الفوري مع السجل التجاري والتحول للفاتورة الموحدة.

### 3. إقامات الموظفين (مقيم):
- **المنصة**: بوابة مقيم الرسمية، تتيح لك تجديد الإقامات لمدة سنتين أو سنة، مع أهمية ربط الفحص الطبي والتأمين الصحي الفاعل للموظف وعائلته ومطابقة مهنة منصة قوى.

بإمكانك دائماً سحب أي مستند ورفعه بمركز "الواردات" الرقمي الذكي بالنظام لكي أتولى سحبه بدقة وتأكيد تفاصيله ومطابقتها لك في ثوانٍ معدودة!`;
  }

  if (msg.includes('عقد_عمل') || msg.includes('صيغ') || msg.includes('عقد') || msg.includes('خطاب') || msg.includes('نموذج')) {
    return `يسرني جداً تزويدك بنموذج عقد عمل سعودي موحد ومعتمد، متوافق مع نظام العمل والعمال السعودي والنسخ المعمول بها في منصة "قوى":

### 📄 مسودة عقد عمل سعودي موحد (نسخة عامة ملخصة)

**عقــد عمـــل**
إنه في يوم: [التاريخ] تم الاتفاق بين كل من:
1. **الطرف الأول**: [اسم شركتك] لخدمات وموارد المقاولات، سجل تجاري رقم: [رقمه]، ويمثلها السيد: [المدير العام].
2. **الطرف الثاني**: السيد/ة: [اسم الموظف]، الجنسية: [جنسيته]، رقم الهوية/الإقامة: [الرقم].

**البنود الرئيسية للعقد**:
- **البند الأول (المهنة والمهام)**: يلتزم الطرف الثاني بالعمل لدى الطرف الأول بوظيفة **[اسم الوظيفة]** وتحت التوجيه الكامل من إدارة المنشأة.
- **البند الثاني (مدة العقد)**: تبدأ فترة العمل من تاريخ: [التاريخ] ولمدة **[سنة واحدة تجدد تلقائياً]** ما لم يُشعر أحد الطرفين الآخر كتابياً قبل 60 يوماً بعدم الرغبة بالتجديد.
- **البند الثالث (الرواتب والمزايا)**: يتقاضى الطرف الثاني راتباً أساسياً شهرياً قدره **[الأجر الأساسي]** مع إتاحة سكن وبدل نقل وتغطية أمن وتأمين صحي ومستحقات مكافأة نهاية الخدمة المنصوص عليها نظاماً.
- **البند الرابع (قواعد الانضباط)**: يخضع هذا العقد وبنوده المفسرة وأخلاقيات العمل لنظام العمل والعمال في المملكة العربية السعودية واللائحة الداخلية للمنشأة.

**التوقيعات**:
- **الطرف الأول (ممثلاً عن الشركة)**: ...........................
- **الطرف الثاني (الموظف)**: ...........................

*يمكنك استخدام هذا كمسودة سريعة للتوقيع المبدئي الداخلي، مع الأخذ بالاعتبار وجوب توثيقه رقمياً عبر منصة "قوى" لتسجيل الرابط الحكومي المعتمد.*`;
  }

  return `أهلاً بك في نظام **موارد (Mawared ERP)** الذكي لإدارة الشركات السعودية 🇸🇦.

أنا مستشارك المدمج للأنظمة والحوكمة لتسيير وتسهيل إجراءاتك التجارية والتشغيلية. يُسعدني مساعدتك في:
1. **حوكمة ومطابقة الأوراق الرسمية**: السجل التجاري، بلدي، الدفاع المدني، التأمينات، مدد وقوى.
2. **حسابات السعودة**: تحليل نسب نطاقات ومقترحات التوازن التوطيني لشركتك.
3. **مخاطبات الموظفين**: صياغة عقود، خطابات إنذار، مخالصات نهاية الخدمة والمقالات الإجرائية.
4. **العمليات والمالية**: إدارة ميزانية فواتير الرخص، المصروفات ومراجعة الأجور.

ما هي المسألة التي تود مناقشتها أو صياغتها لدعم وتسهيل أعمال شركتك اليوم؟`;
}
