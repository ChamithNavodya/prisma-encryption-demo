# Prisma Transparent Field-Level Encryption (TLE)

A high-performance implementation of transparent, field-level encryption for Prisma using the Prisma Client Extension API. This project demonstrates how to encrypt sensitive data at rest while maintaining search capabilities via deterministic hashing.

## 🚀 Overview

In modern application development, protecting sensitive user data (like PII) is critical. This project provides a seamless way to handle encryption and decryption automatically, making it invisible to the application logic.

### Why Field-Level Encryption?

- **Security at Rest**: Even if the database is compromised, sensitive fields remain encrypted and unreadable.
- **Compliance**: Helps meet regulatory requirements like GDPR, HIPAA, and PCI-DSS.
- **Zero-Trust**: Decryption only happens within the application layer using protected keys.

## ✨ Key Features

- **Transparent Decryption**: Automatically decrypts fields on retrieval (find, update, etc.).
- **Automatic Encryption**: Encrypts data before it reaches the database.
- **Searchable Encryption**: Uses blind indexing (SHA-256 HMAC) to allow equality searches on encrypted data without compromising security.
- **Industry Standard AES-256-GCM**: Uses Authenticated Encryption with Associated Data to ensure both confidentiality and integrity.
- **Clean API Response**: Custom logic ensures internal encryption artifacts (`_enc` fields, hashes) are stripped before the response is sent to the consumer.

## 🛠️ How It Works

The system is built on three core pillars:

### 1. The Metadata Registry

Uses TypeScript decorators (`@EncryptedField`) to mark entity properties for encryption. This creates a central registry that the Prisma extension uses to know which fields to process.

### 2. The Encryption Service

A robust service using Node.js `crypto` module:

- **AES-256-GCM** for randomized encryption (unique IV per field).
- **HMAC-SHA256** for deterministic hashing (searchable "blind index").

### 3. The Prisma Extension

The "brain" of the project. It intercepts Prisma queries:

- **Query Phase**: Intercepts `where` clauses to swap searchable fields with their hashes and encrypts incoming `data`.
- **Result Phase**: Intercepts query results to decrypt fields and strip internal metadata in a single, high-performance pass.

## 📁 Project Structure

```text
src/
├── common/encryption/         # Core encryption logic & decorators
├── prisma/extensions/         # The Prisma Extension implementation
├── modules/user/              # User entity and business logic
└── main.ts                    # Express server and Prisma initialization
```

## ⚙️ Setup & Installation

### 1. Prerequisites

- Node.js (v18+)
- PostgreSQL database

### 2. Configuration

Clone the repository and create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Generate a secure 32-byte key for encryption (Base64 encoded):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Database Setup

```bash
npx prisma migrate dev
```

### 5. Running the Project

```bash
npm run dev
```

## 🧪 Testing

### Create a User

```bash
curl -X POST http://localhost:3000/users \
     -H "Content-Type: application/json" \
     -d '{"firstName": "John Doe", "email": "john@example.com"}'
```

### Search by Email

```bash
curl "http://localhost:3000/users/search?email=john@example.com"
```

The response will contain the plain-text `firstName` and `email`, but the database will only store the encrypted versions.
