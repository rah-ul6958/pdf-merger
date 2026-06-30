# 📄 PDFTools Pro

> Professional PDF tools suite — Merge, Split, Compress, Convert, and more. All in one place.

---

## ✨ Features

PDFTools Pro packs **14 powerful PDF tools**:

| # | Tool | Description |
|---|------|-------------|
| 1 | **Merge PDF** | Combine multiple PDF files into one |
| 2 | **Split PDF** | Split a PDF into multiple files |
| 3 | **Compress PDF** | Reduce PDF file size without quality loss |
| 4 | **PDF to JPG** | Convert PDF pages to JPG images |
| 5 | **JPG to PDF** | Convert JPG images to PDF |
| 6 | **Extract Text** | Extract text content from PDF files |
| 7 | **Protect PDF** | Add password protection to PDFs |
| 8 | **Unlock PDF** | Remove password from protected PDFs |
| 9 | **Rotate PDF** | Rotate PDF pages to any angle |
| 10 | **Delete Pages** | Remove specific pages from a PDF |
| 11 | **Rearrange Pages** | Reorder pages within a PDF |
| 12 | **Add Watermark** | Add text or image watermarks to PDFs |
| 13 | **Word to PDF** | Convert Word documents to PDF |
| 14 | **PDF to Word** | Convert PDF to editable Word documents |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 18, TypeScript, Tailwind CSS |
| **UI Components** | Radix UI, shadcn/ui, Framer Motion, Lucide Icons |
| **State Management** | Zustand |
| **Backend** | Express.js, TypeScript |
| **Database** | PostgreSQL + Prisma ORM |
| **PDF Processing** | pdf-lib, pdf-parse, Sharp |
| **Auth** | JWT, Google OAuth 2.0 |
| **File Upload** | Multer, Cloudinary (optional) |

---

## 📸 Screenshots

> _Screenshots coming soon. Add your screenshots here._

```
screenshots/
├── home.png
├── tools.png
├── merge-pdf.png
├── dashboard.png
└── settings.png
```

---

## 📋 Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- **PostgreSQL** >= 14
- **Git**

---

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/pdftools-pro.git
cd pdftools-pro
```

### 2. Install all dependencies

```bash
npm run install:all
```

This installs root, `server/`, and `client/` dependencies in one command.

### 3. Set up PostgreSQL database

Create a new PostgreSQL database:

```sql
CREATE DATABASE pdftools;
```

### 4. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
cd server && cp .env.example .env && cd ..
```

Update `server/.env` with your database credentials, JWT secret, and Google OAuth keys.

### 5. Run Prisma migrations

```bash
npm run db:push
```

Or use migrations for production:

```bash
npm run db:migrate
```

### 6. Seed the database

```bash
npm run db:seed
```

### 7. Start the development server

```bash
npm run dev
```

This starts both the Express server (`:5000`) and Next.js client (`:3000`) concurrently.

---

## 📁 Project Structure

```
pdftools-pro/
├── client/                         # Next.js frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/             # Auth pages (login, register)
│   │   │   ├── (dashboard)/        # Dashboard pages
│   │   │   ├── (marketing)/        # Marketing pages (about, pricing, faq)
│   │   │   ├── (tools)/            # PDF tool pages
│   │   │   ├── layout.tsx          # Root layout
│   │   │   ├── page.tsx            # Landing page
│   │   │   ├── loading.tsx
│   │   │   └── not-found.tsx
│   │   ├── components/
│   │   │   ├── home/               # Homepage sections
│   │   │   ├── layout/             # Header, Footer, MobileMenu
│   │   │   ├── shared/             # Shared components (FileUpload, ToolPageLayout)
│   │   │   └── ui/                 # shadcn/ui components
│   │   ├── lib/                    # Utilities, API client
│   │   └── store/                  # Zustand stores
│   ├── tailwind.config.ts
│   └── next.config.js
├── server/                         # Express backend
│   ├── src/
│   │   ├── config/                 # App configuration
│   │   ├── controllers/            # Route controllers
│   │   ├── middleware/             # Auth, upload, validation, error handler
│   │   ├── routes/                 # API routes
│   │   ├── services/               # PDF & conversion services
│   │   ├── types/                  # TypeScript types
│   │   └── utils/                  # Helpers
│   ├── prisma/
│   │   ├── schema.prisma           # Database schema
│   │   └── seed.ts                 # Seed script
│   └── uploads/                    # Uploaded files
├── uploads/                        # Global uploads
├── temp/                           # Temporary processing files
├── package.json                    # Root scripts (dev, build, install:all)
├── .env.example
└── README.md
```

---

## 📡 API Documentation

### Base URL

```
http://localhost:5000/api
```

### Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Login with email/password | No |
| POST | `/auth/google` | Login with Google OAuth | No |
| GET | `/auth/me` | Get current user profile | Yes |
| GET | `/files` | List user files | Yes |
| POST | `/files/upload` | Upload a file | Yes |
| GET | `/files/:id` | Get file details | Yes |
| GET | `/files/:id/download` | Download a file | Yes |
| DELETE | `/files/:id` | Delete a file | Yes |
| POST | `/tools/merge` | Merge multiple PDFs | No |
| POST | `/tools/split` | Split a PDF | No |
| POST | `/tools/compress` | Compress a PDF | No |
| POST | `/tools/protect` | Add password to PDF | No |
| POST | `/tools/unlock` | Remove PDF password | No |
| POST | `/tools/rotate` | Rotate PDF pages | No |
| POST | `/tools/extract-text` | Extract text from PDF | No |
| POST | `/tools/jpg-to-pdf` | Convert JPG to PDF | No |
| POST | `/tools/pdf-to-jpg` | Convert PDF to JPG | No |
| GET | `/users/profile` | Get user profile | Yes |
| PUT | `/users/profile` | Update user profile | Yes |

### Health Check

```
GET /api/health → { "status": "ok", "timestamp": "..." }
```

---

## 🔐 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@localhost:5432/pdftools?schema=public` |
| `JWT_SECRET` | Secret key for JWT signing | — |
| `JWT_EXPIRES_IN` | JWT token expiration | `7d` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | — |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | — |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `UPLOAD_DIR` | File upload directory | `./uploads` |
| `TEMP_DIR` | Temporary files directory | `./temp` |
| `MAX_FILE_SIZE` | Max upload size in bytes | `52428800` (50MB) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (production) | — |
| `CLOUDINARY_API_KEY` | Cloudinary API key (production) | — |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (production) | — |

---

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m "feat: add amazing feature"`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Commit Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — new feature
- `fix:` — bug fix
- `docs:` — documentation changes
- `style:` — code style changes (formatting, etc.)
- `refactor:` — code refactoring
- `test:` — adding or updating tests
- `chore:` — maintenance tasks

### Code Style

- TypeScript strict mode
- ESLint + Prettier for formatting
- Tailwind CSS for styling
- shadcn/ui component patterns

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2026 PDFTools Pro

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
