import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-24">
      <p className="eyebrow eyebrow-accent">Ошибка 404</p>
      <h1 className="text-h1 mt-4 max-w-3xl font-semibold">Страница не найдена</h1>
      <p className="mt-4 max-w-xl text-lg text-graphite/75">Возможно, товар перенесён или адрес введён с ошибкой.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/ru/catalog/" className="btn btn-dark">
          Каталог продукции
        </Link>
        <Link href="/ru/request/" className="btn btn-primary">
          Получить коммерческое предложение
        </Link>
      </div>
    </div>
  );
}
