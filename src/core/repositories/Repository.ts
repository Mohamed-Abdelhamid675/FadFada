/**
 * Repositories hide WHERE data is stored.
 * Today it is mock data and the browser's localStorage; later it can be a real
 * database (PostgreSQL) without changing the services or the screens.
 */
export interface ReadOnlyRepository<T> {
  findAll(): T[];
  findById(id: string): T | undefined;
}

export interface Repository<T> extends ReadOnlyRepository<T> {
  save(entity: T): void;
  delete(id: string): void;
}
