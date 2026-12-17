# QuestAPI-UI

Клиент каталога квестов на Vite и TypeScript. Реализованы вход по email, проверка роли через профиль, выход и обработка истечения сессии.

## Локальный запуск

Понадобятся Node.js 22 (от 22.13) или 24+, npm, .NET SDK 8 или новее с установленной средой ASP.NET Core 8 и PostgreSQL. В QuestAPI проверьте настройку подключения `ConnectionStrings:DefaultConnection` для локальной учебной базы. Сервер при запуске создаёт схему и заполняет пустые таблицы начальными данными.

Если настроенная база уже содержит таблицы от предыдущей версии проекта, задайте отдельную базу для клиента. В PowerShell из `FullProject` следующий блок сохраняет параметры подключения проекта и меняет имя базы только для текущего терминала:

```powershell
$config = Get-Content -Raw QuestAPI/API/appsettings.json | ConvertFrom-Json
$connection = [System.Data.Common.DbConnectionStringBuilder]::new()
$connection.set_ConnectionString($config.ConnectionStrings.DefaultConnection)
$connection['Database'] = 'questapi_ui_stage1'
$env:ConnectionStrings__DefaultConnection = $connection.get_ConnectionString()
```

Из каталога `FullProject` в первом терминале запустите API:

```powershell
dotnet run --project QuestAPI/API --launch-profile http
```

Во втором терминале запустите клиент:

```powershell
cd QuestAPI-UI
npm install
npm run dev
```

Откройте [форму входа](http://127.0.0.1:5173/#/login). Vite пересылает запросы с префиксом `/api` в QuestAPI на `127.0.0.1:5123`. Описание методов API доступно в [Swagger](http://localhost:5123/swagger).

### Вход на локальной учебной базе

| Email | Пароль из SeedData | Результат |
|---|---|---|
| admin@example.com | Admin1234 | Имя администратора и подтверждение доступа |
| moderator@example.com | Moder1234 | Сообщение о необходимости роли администратора |
| player@example.com | Player1234 | Сообщение о необходимости роли администратора |

После успешного POST `/api/auth/login` клиент запрашивает собственный профиль через GET `/api/users/{id}` с Bearer-токеном. При сетевой ошибке «Повторить» заново загружает профиль. Доступ определяет поле role. Сессия хранится в памяти вкладки. «Выйти», перезагрузка страницы, наступление срока exp или HTTP 401 активной сессии возвращают к форме входа.

## Проверки

Из каталога `QuestAPI-UI` выполните `npm run lint` и `npm run build`. Сборка проверяет типы клиентского кода и конфигурации Vite, затем создаёт статические файлы в `dist/`. Для размещения сборки сервер должен направлять запросы `/api` в QuestAPI.

Этапы разработки и контракты API описаны в [роадмапе](ROADMAP.md).
