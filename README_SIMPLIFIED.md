# IntraPaste - Simplified Version

A simplified version of IntraPaste that supports text, images, and compressed files (up to 100MB) without database dependencies.

## Features

- **Text Sharing**: Quick text content sharing
- **Image Upload**: Support for common image formats (JPG, PNG, GIF, WebP)
- **Compressed Files**: Support for ZIP, RAR, 7Z, TAR, GZ, BZ2, XZ files up to 100MB
- **Multi-language**: 7 languages supported
- **No Database**: Uses in-memory storage with local file system
- **Auto Cleanup**: Content expires after 24 hours

## Simplified Architecture

### Removed Features
- Database (Prisma/SQLite)
- User authentication
- Admin panel
- MinIO object storage
- Real-time SSE updates
- Video/Audio support
- Complex file management

### New Storage System
- **Memory Storage**: Cards stored in memory Map
- **Local Files**: Files saved to `uploads/` directory
- **Simple Expiration**: 24-hour automatic cleanup
- **Rate Limiting**: Upload limits per IP

## File Structure

```
lib/
├── storage.ts          # In-memory card storage
├── fileStorage.ts      # Local file management
├── uploadLimit.ts      # Upload validation (100MB limit)
└── i18n/              # Multi-language support

app/api/
├── cards/route.ts      # Card CRUD operations
├── upload/route.ts     # File upload handling
└── files/[...path]/    # Static file serving
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create uploads directory:
```bash
mkdir uploads
```

3. Run development server:
```bash
npm run dev
```

## Supported File Types

### Images
- JPG, JPEG, PNG, GIF, WebP

### Compressed Files
- ZIP, RAR, 7Z, TAR, GZ, BZ2, XZ

### File Size Limit
- Maximum: 100MB per file

## API Endpoints

- `GET /api/cards` - Get all cards
- `POST /api/cards` - Create new card
- `DELETE /api/cards` - Clear all cards
- `POST /api/upload` - Upload file
- `GET /api/files/[...path]` - Serve uploaded files

## Environment Variables

No environment variables required for basic functionality.

## Deployment

### Docker
```bash
docker build -t intrapaste-simple .
docker run -p 3210:3210 -v ./uploads:/app/uploads intrapaste-simple
```

### Manual
```bash
npm run build
npm start
```

## Security Notes

- Deploy in intranet environment only
- Files are stored locally in uploads/ directory
- No authentication required
- Rate limiting prevents abuse
- Automatic cleanup after 24 hours