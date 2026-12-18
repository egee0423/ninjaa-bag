# EduGuide Mongolia

Монгол сурагч, оюутнуудад зориулсан **их сургуулийн элсэлт, ЭЕШ тооцоолуур, Holland RIASEC мэргэжлийн сорил, 100% тэтгэлгийн хөтөч, GPA болон IELTS/SAT дүйцүүлэлтийн** хос хэлтэй (MN / EN) вэб аппликейшн.

A bilingual (Mongolian & English) university admissions, EYESH score calculator, Holland RIASEC career discovery, scholarship checklist, GPA calculator, and IELTS/SAT equivalency web application for Mongolian students.

---

## Боломжууд / Features

- **Нүүр & 4 алхмын хөтөч (Get Started)**: Өөрийн явцыг хянах самбар, зорилгоор хурдан шилжих холбоосууд.
- **ЭЕШ тооцоолуур (EYESH Calculator)**: Суурь (70%) + Дагалдах (30%) жигнэсэн оноо бодож, тэнцэх их сургуулиудыг шууд шүүх.
- **Мэргэжил сонголт (RIASEC Career Fit)**: 12 асуулттай Жон Холландын RIASEC үнэлгээ + радар диаграмм эсвэл чиглэл өөрөө сонгох горим.
- **15 их сургуулийн лавлах (Universities Directory)**: МУИС, ШУТИС, СЭЗИС, АШУҮИС болон гадаадын сургуулиудын босго, төлбөр, 3 хүртэлх сургууль зэрэгцүүлэн харьцуулах.
- **8 тэтгэлгийн заавар (Scholarship Guides)**: Илгээлт-2100, Оюу Толгой, MEXT, GKS, Унгар зэрэг тэтгэлгүүдийн цаглабар ба бичиг баримтын чек-лист.
- **Эрэлттэй мэргэжлүүд (Programs & Salaries)**: ЭЕШ шаардлага ба жишиг эхлэх цалингийн хүснэгт.
- **GPA & IELTS/SAT хөрвүүлэгч**: 4.0 голч тооцоолох, хувь хөрвүүлэх, БҮТ (eec.mn)-ийн дүйцүүлэлтийн хүснэгт ба 5 алхам.

---

## Локал орчинд ажиллуулах / Local Setup

```bash
# 1. Сангуудыг суулгах / Install dependencies
npm install

# 2. Хөгжүүлэлтийн сервер асаах / Start dev server (http://localhost:3000)
npm run dev

# 3. Билд хийх / Production build
npm run build
```

---

## GitHub руу оруулах заавар / Push to GitHub

1. AI Studio дээрх **Download / Export** товчоор төслийн ZIP файлыг татаж задлана.
2. Задалсан хавтас дотроо терминал нээж доорх командыг ажиллуулна:

```bash
git init
git add .
git commit -m "Initial commit: EduGuide Mongolia"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO-NAME>.git
git push -u origin main
```

3. **GitHub Pages дээр үнэгүй байршуулах (сонголттой)**:
   - GitHub репогийн **Settings → Pages → Build and deployment → Source** хэсгээс **GitHub Actions** сонгоно.
   - `main` салбар луу push хийх бүрд `.github/workflows/deploy.yml` автоматаар билд хийж нийтэлнэ.

---

## Технологи / Tech Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Lucide Icons + Custom Hand-Drawn SVG Doodles
