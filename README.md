# ShopStream — 5-Microservice TypeScript MERN E-Commerce

## Infrastructure
Start MongoDB (`27017`), Redis (`6379`), Kafka (`9092`), and Kafka UI (`8090`):
```bash
docker compose up -d
```

## Services & Ports
- `gateway`: `http://localhost:4000`
- `auth-service`: `http://localhost:4001`
- `product-service`: `http://localhost:4002`
- `order-service`: `http://localhost:4003`
- `payment-service`: `http://localhost:4004`
- `notification-service`: `http://localhost:4005`
- `frontend`: `http://localhost:5173`
