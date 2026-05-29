# React Query — Kullanım Rehberi

## Katman Haritası

```
src/
  types/
    api.ts              # ApiResponse<T>, PaginatedResponse<T>, ApiError
  lib/
    query-client.ts     # Singleton QueryClient — staleTime, retry, gcTime
    api-client.ts       # Base fetch wrapper (http.get / post / put / patch / delete)
  hooks/
    use-app-query.ts    # useAppQuery (primitive) + createQueryHook (factory)
    use-app-mutation.ts # useAppMutation (primitive) + createMutationHook (factory)
```

---

## Ne Zaman Hangi API

| Durum | Kullan |
|---|---|
| Feature'a özel, birden fazla yerde kullanılacak query | `createQueryHook` |
| Feature'a özel, birden fazla yerde kullanılacak mutation | `createMutationHook` |
| Tek seferlik, component içine gömülü query | `useAppQuery` |
| Tek seferlik, component içine gömülü mutation | `useAppMutation` |

**Kural:** Aynı endpoint'i 2+ component kullanıyorsa factory'ye geç.

---

## 1. createQueryHook — Feature Hook Tanımı

Her feature klasöründe bir `api.ts` dosyası oluştur. Hook'u orada tanımla.

```ts
// src/features/posts/api.ts
import { createQueryHook } from "@/hooks/use-app-query"
import { http } from "@/lib/api-client"
import type { Post } from "./types"

// ✅ Hook tanımı: queryKey sabit, tip güvenli
export const usePostsQuery = createQueryHook(
  ["posts"],
  (params: { page: number; limit: number }) =>
    http.get<Post[]>(`/posts?page=${params.page}&limit=${params.limit}`),
)

export const usePostByIdQuery = createQueryHook(
  ["posts", "detail"],
  (id: string) => http.get<Post>(`/posts/${id}`),
)
```

### Kullanım

```tsx
// src/features/posts/PostList.tsx
import { usePostsQuery } from "./api"

export function PostList() {
  const { data, isPending, error } = usePostsQuery({ page: 1, limit: 10 })

  if (isPending) return <Spinner />
  if (error) return <p>{error.message}</p>

  return (
    <ul>
      {data?.map((post) => <li key={post.id}>{post.title}</li>)}
    </ul>
  )
}
```

### QueryKey Nasıl Çalışır?

`createQueryHook(["posts"], fetcher)` çağrısı ile:

| Çağrı | Cache Key |
|---|---|
| `usePostsQuery({ page: 1 })` | `["posts", { page: 1 }]` |
| `usePostsQuery({ page: 2 })` | `["posts", { page: 2 }]` |
| `usePostByIdQuery("abc")` | `["posts", "detail", "abc"]` |

Her farklı param seti **ayrı cache entry**'sidir. Aynı params tekrar çağrıldığında network isteği atılmaz.

---

## 2. createMutationHook — Feature Hook Tanımı

```ts
// src/features/posts/api.ts
import { createMutationHook } from "@/hooks/use-app-mutation"
import { http } from "@/lib/api-client"
import type { Post, CreatePostDto, UpdatePostDto } from "./types"

// ✅ Başarı sonrası ["posts"] listesini otomatik yeniler
export const useCreatePostMutation = createMutationHook(
  (body: CreatePostDto) => http.post<Post>("/posts", body),
  { invalidates: [["posts"]] },
)

export const useUpdatePostMutation = createMutationHook(
  ({ id, body }: { id: string; body: UpdatePostDto }) =>
    http.put<Post>(`/posts/${id}`, body),
  { invalidates: [["posts"]] },
)

export const useDeletePostMutation = createMutationHook(
  (id: string) => http.delete<void>(`/posts/${id}`),
  { invalidates: [["posts"]] },
)
```

### Kullanım

```tsx
// src/features/posts/CreatePostForm.tsx
import { useCreatePostMutation } from "./api"
import { toast } from "sonner"

export function CreatePostForm() {
  const { mutate, isPending } = useCreatePostMutation({
    // call-site onSuccess hem factory invalidation'dan SONRA çalışır
    onSuccess: () => toast.success("Post oluşturuldu!"),
    onError: (error) => toast.error(error.message),
  })

  return (
    <Button
      disabled={isPending}
      onClick={() => mutate({ title: "Hello", content: "World" })}
    >
      {isPending ? "Kaydediliyor..." : "Kaydet"}
    </Button>
  )
}
```

---

## 3. Primitive API — Tek Seferlik Kullanım

```tsx
// Birden fazla yerde kullanılmayacaksa doğrudan kullan
import { useAppQuery } from "@/hooks/use-app-query"
import { useAppMutation } from "@/hooks/use-app-mutation"
import { http } from "@/lib/api-client"

// Query
const { data } = useAppQuery(
  ["dashboard", "stats"],
  () => http.get<DashboardStats>("/dashboard/stats"),
)

// Mutation
const { mutate } = useAppMutation(
  (id: string) => http.delete<void>(`/comments/${id}`),
  { onSuccess: () => refetch() },
)
```

---

## 4. Hata Yönetimi

`apiClient` başarısız response'larda `ApiError` throw eder. Hook'larda `error` field'ı `ApiError` tipindedir.

```tsx
const { error } = usePostsQuery({ page: 1 })

if (error) {
  // error.message  → "Not found"
  // error.statusCode → 404
  // error.errors   → { "title": ["Title is required"] }
}
```

### Form Validasyon Hatalarını Gösterme

```tsx
const { mutate, error } = useCreatePostMutation()

// Field-level hataları formda göster
const fieldError = error?.errors?.["title"]?.[0]
```

---

## 5. Cache Invalidation Stratejileri

### A) Factory ile otomatik (önerilen)
```ts
createMutationHook(fn, { invalidates: [["posts"]] })
```

### B) Manuel — imperatif invalidation
```tsx
const client = useQueryClient()
client.invalidateQueries({ queryKey: ["posts"] })
```

### C) Optimistic update (ileri seviye)
```tsx
createMutationHook(fn, {
  defaultOptions: {
    onMutate: async (newPost) => {
      await client.cancelQueries({ queryKey: ["posts"] })
      const previous = client.getQueryData(["posts"])
      client.setQueryData(["posts"], (old) => [...old, newPost])
      return { previous } // context olarak onError'a gider
    },
    onError: (_err, _vars, context) => {
      client.setQueryData(["posts"], context?.previous)
    },
  },
})
```

---

## 6. Ortam Değişkeni

`.env` dosyasına ekle:

```env
VITE_API_URL=http://localhost:5000/api
```

`VITE_API_URL` boş bırakılırsa relative path (`/api/...`) kullanılır.

---

## 7. Varsayımlar & Bilinçli Sınırlar

| Konu | Varsayım |
|---|---|
| Auth header | `apiClient` şu an Bearer token eklemez — interceptor gerekiyorsa `api-client.ts`'deki `headers` bloğuna `Authorization` ekle |
| Error shape | Sunucu her zaman `{ message, statusCode }` döner; farklı bir shape varsa `apiClient`'taki catch bloğunu güncelle |
| 204 No Content | `undefined` döner — `TData = void` olarak tiplendir |
