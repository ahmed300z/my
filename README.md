# Hyper-Local Marketplace - PHP Backend

PHP backend for the Hyper-Local Multi-Vendor Marketplace system.

## Features

- **Vendor Registration & Application**: Multi-step approval workflow
- **Admin Approval System**: Quality scoring and verification
- **Store Management**: Admin-approved stores only
- **Trust Badges**: Quality indicators and verification
- **Authentication**: JWT-based auth system
- **RESTful API**: Complete API for React frontend

## Requirements

- PHP 8.1+
- MySQL 8.0+
- Composer
- Apache/Nginx (for production)

## Installation

1. **Install Dependencies**
   ```bash
   composer install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Create Uploads Directory**
   ```bash
   mkdir uploads
   chmod 755 uploads
   ```

4. **Start Development Server**
   ```bash
   composer start
   ```
   Server will run on `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Vendor Application
- `GET /api/vendor-application` - Get application
- `POST /api/vendor-application` - Create/update application
- `POST /api/vendor-application/submit` - Submit for review
- `GET /api/vendor-application/status` - Get status

### Admin Management
- `GET /api/admin/vendor-applications` - List applications
- `PUT /api/admin/vendor-applications/{id}/status` - Update status
- `GET /api/admin/vendor-applications/stats` - Get statistics

### Public Access
- `GET /api/stores` - Get approved stores
- `GET /api/products` - Get products

## Database Schema

The PHP backend uses the same MySQL database as the Node.js version:

- **Users**: User accounts with vendor application status
- **VendorApplications**: Multi-step application workflow
- **Stores**: Admin-approved stores with trust badges
- **Products**: Store products
- **Orders**: Customer orders

## Frontend Integration

The React frontend can connect to the PHP backend by updating the API URL:

```javascript
// In client/src/api.js
const API_URL = 'http://localhost:8000/api';
```

## Key Differences from Node.js Version

1. **Framework**: Slim PHP 4 instead of Express.js
2. **ORM**: Eloquent instead of Sequelize
3. **Authentication**: JWT with PHP implementation
4. **Validation**: Custom validation instead of express-validator
5. **Middleware**: PSR-15 compliant middleware

## Development

### Running Tests
```bash
composer test
```

### Code Style
```bash
composer run phpcs
```

### Database Migrations
```bash
composer migrate
```

## Production Deployment

1. **Set Environment Variables**
   ```bash
   export APP_ENV=production
   export APP_DEBUG=false
   ```

2. **Configure Web Server**
   
   **Apache (.htaccess)**:
   ```apache
   RewriteEngine On
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteRule ^ index.php [QSA,L]
   ```
   
   **Nginx**:
   ```nginx
   location / {
       try_files $uri $uri/ /index.php?$query_string;
   }
   ```

3. **Set File Permissions**
   ```bash
   chmod -R 755 uploads/
   chmod -R 755 logs/
   ```

## Security Features

- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Comprehensive input sanitization
- **CORS Protection**: Configurable CORS headers
- **SQL Injection Prevention**: Eloquent ORM protection
- **XSS Protection**: Output escaping
- **Rate Limiting**: Can be added via middleware

## Monitoring & Logging

- **Monolog**: Structured logging
- **Error Handling**: Centralized error management
- **Request Logging**: API request/response logging

## Performance

- **Database Optimization**: Eloquent query optimization
- **Caching**: Can be added via Redis/Memcached
- **File Upload**: Optimized file handling
- **API Response**: JSON response optimization

## Support

For issues and questions:
1. Check the logs in `logs/app.log`
2. Verify database connection
3. Check environment variables
4. Review API endpoint documentation

## License

MIT License - see LICENSE file for details
