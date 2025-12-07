# VTEX Image Check API

Express application to verify if VTEX images exist based on response headers. Designed for deployment on [render.com](https://render.com).

## Endpoints

### Health Check
```
GET /health
```
Returns the API health status.

### Check Image
```
GET /check-image?url=<full-vtex-image-url>
```
or
```
GET /check-image?account=<vtex-account>&filename=<image-filename>
```

#### Parameters
- `url`: Full VTEX image URL (e.g., `https://mystore.vteximg.com.br/arquivos/image.jpg`)
- `account`: VTEX account name (e.g., `mystore`)
- `filename`: Image filename including extension (e.g., `image.jpg`)

#### Response
```json
{
  "exists": true,
  "url": "https://mystore.vteximg.com.br/arquivos/image.jpg",
  "statusCode": 200,
  "statusText": "OK",
  "isValidImage": true,
  "headers": {
    "content-type": "image/jpeg",
    "content-length": "12345",
    "last-modified": "Sat, 07 Dec 2024 12:00:00 GMT"
  },
  "checkedAt": "2024-12-07T12:00:00.000Z"
}
```

## Local Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Run in production mode
npm start
```

## Deploy to Render.com

1. Create a new **Web Service** on render.com
2. Connect your repository
3. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
4. Deploy!

The application uses `process.env.PORT` which render.com sets automatically.
