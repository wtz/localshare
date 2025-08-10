# Migration Guide: IntraPaste Simplified

## What Changed

This simplified version removes complex features and dependencies to create a lightweight, database-free version of IntraPaste.

## Removed Components

### Files Deleted
- `lib/prisma.ts` - Database ORM
- `lib/cleanup.ts` - Database cleanup
- `lib/minio.ts` - Object storage
- `lib/sse.ts` - Server-sent events
- `prisma/` - Database schema and migrations
- `app/admin/` - Admin panel
- `app/api/auth/` - Authentication system
- `app/api/minio/` - MinIO integration
- `app/api/sse/` - Real-time updates
- `app/api/settings/` - Settings management
- `app/api/health/` - Health checks
- `ios/` - iOS application

### Dependencies Removed
- `@prisma/client`
- `prisma`
- `bcryptjs`
- `minio`
- `node-cron`

## New Components

### Files Added
- `lib/storage.ts` - In-memory card storage
- `lib/fileStorage.ts` - Local file management
- `app/api/files/[...path]/route.ts` - Static file serving
- `README_SIMPLIFIED.md` - Simplified documentation
- `package_simplified.json` - Reduced dependencies

### Modified Files
- `lib/uploadLimit.ts` - Reduced to 100MB, only images and compressed files
- `app/api/cards/route.ts` - Uses memory storage instead of database
- `app/api/upload/route.ts` - Local file storage instead of MinIO
- `app/page.tsx` - Removed SSE, simplified data handling

## Data Storage Changes

### Before (Database)
```typescript
// Prisma with SQLite
const cards = await prisma.card.findMany()
```

### After (Memory)
```typescript
// In-memory Map storage
const cards = getCards()
```

## File Storage Changes

### Before (MinIO)
```typescript
// Object storage with presigned URLs
const url = await minioClient.presignedPutObject()
```

### After (Local)
```typescript
// Direct file system storage
const filePath = await saveFile(buffer, fileName)
```

## Migration Steps

1. **Backup Data**: Export any important content from the old version
2. **Update Dependencies**: Use the simplified package.json
3. **Remove Database**: No database setup required
4. **Create Uploads Directory**: `mkdir uploads`
5. **Update Environment**: No environment variables needed for basic functionality

## Limitations

- **No Persistence**: Data is lost on server restart
- **No Authentication**: No admin panel or user management
- **No Real-time Updates**: Manual refresh every 30 seconds
- **Limited File Types**: Only images and compressed files
- **Single Server**: No distributed storage support

## Benefits

- **Simpler Deployment**: No database setup required
- **Faster Startup**: No migrations or external dependencies
- **Lower Resource Usage**: Minimal memory footprint
- **Easier Maintenance**: Fewer moving parts
- **Quick Setup**: Ready to run immediately

## Recommended Use Cases

- **Development/Testing**: Quick temporary file sharing
- **Small Teams**: Internal document sharing
- **Prototyping**: Rapid deployment for demos
- **Educational**: Learning Next.js without complex setup