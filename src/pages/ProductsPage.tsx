import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TableSortLabel,
  IconButton,
  Tooltip,
  Checkbox,
  Switch,
  Avatar,
  Typography,
  Divider,
  Pagination,
  InputAdornment,
} from "@mui/material";
import {
  Add as AddIcon,
  Logout as LogoutIcon,
  DeleteOutline,
  Search,
} from "@mui/icons-material";
import { productsApi } from "@/api/client";
import type { Product, NewProduct } from "@/types/api";
import { clearToken } from "@/api/authStorage";
import { AppLoader } from "@/components/AppLoader";
import { useToast } from "@/components/useToast";

type SortField = "price" | "rating";
type SortOrder = "asc" | "desc";

export function ProductsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [sortField, setSortField] = useState<SortField>("price");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [availableIds, setAvailableIds] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);

  const pageSize = 8;
  const [newProduct, setNewProduct] = useState<NewProduct>({
    title: "",
    price: 0,
    brand: "",
    sku: "",
  });

  // Загрузка товаров
  const fetchProducts = useCallback(
    async (query: string, isSearch = false) => {
      try {
        if (isSearch) {
          setSearchLoading(true);
        } else {
          setLoading(true);
        }
        const response = query
          ? await productsApi.search(query)
          : await productsApi.getAll();
        setProducts(response.products);
        setAvailableIds(new Set(response.products.map((p) => p.id)));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Ошибка загрузки";
        showToast({ message, severity: "error" });
      } finally {
        setLoading(false);
        setSearchLoading(false);
      }
    },
    [showToast],
  );

  // Начальная загрузка
  useEffect(() => {
    fetchProducts("");
  }, [fetchProducts]);

  // Debounced поиск
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(searchQuery, true);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, fetchProducts]);

  // Сортировка
  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [products, sortField, sortOrder]);

  const pageCount = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const pagedProducts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedProducts.slice(start, start + pageSize);
  }, [sortedProducts, page]);

  useEffect(() => {
    setPage((p) => Math.min(p, pageCount));
  }, [pageCount]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleToggleAll = (checked: boolean) => {
    if (!checked) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(pagedProducts.map((p) => p.id)));
  };

  const handleToggleOne = (id: number, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleToggleAvailability = (id: number, checked: boolean) => {
    setAvailableIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleDelete = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setAvailableIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    showToast({ message: "Товар удалён", severity: "success" });
  };

  const handleAddProduct = () => {
    if (!newProduct.title.trim()) {
      showToast({ message: "Наименование обязательно", severity: "warning" });
      return;
    }

    const product: Product = {
      id: -Date.now(),
      title: newProduct.title,
      description: "",
      price: newProduct.price,
      discountPercentage: 0,
      rating: 0,
      stock: 0,
      brand: newProduct.brand,
      category: "",
      thumbnail: "",
      images: [],
    };

    setProducts([product, ...sortedProducts]);
    setShowAddForm(false);
    setNewProduct({ title: "", price: 0, brand: "", sku: "" });
    setAvailableIds((prev) => new Set(prev).add(product.id));
    showToast({ message: "Товар добавлен", severity: "success" });
  };

  const handleLogout = () => {
    clearToken();
    navigate("/login");
  };

  if (loading) {
    return <AppLoader fullScreen />;
  }

  const allChecked =
    pagedProducts.length > 0 &&
    pagedProducts.every((p) => selectedIds.has(p.id));
  const someChecked =
    pagedProducts.some((p) => selectedIds.has(p.id)) && !allChecked;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", p: 3 }}>
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            mb: 2,
          }}
        >
          <Typography variant="h4">Товары</Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <TextField
              placeholder="Поиск..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={searchLoading}
              sx={{ width: 360 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setShowAddForm(!showAddForm)}
            >
              Добавить
            </Button>
            <Tooltip title="Выход">
              <IconButton onClick={handleLogout} color="error">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Форма добавления товара */}
        {showAddForm && (
          <Paper
            sx={{
              p: 2.5,
              mb: 2,
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography variant="h4" sx={{ mb: 1.5 }}>
              Новый товар
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <TextField
                label="Наименование"
                value={newProduct.title}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, title: e.target.value })
                }
                sx={{ minWidth: 260 }}
              />
              <TextField
                label="Цена"
                type="number"
                value={newProduct.price}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    price: Number(e.target.value),
                  })
                }
                sx={{ width: 160 }}
              />
              <TextField
                label="Бренд"
                value={newProduct.brand}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, brand: e.target.value })
                }
                sx={{ width: 200 }}
              />
              <TextField
                label="Артикул"
                value={newProduct.sku}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, sku: e.target.value })
                }
                sx={{ width: 200 }}
              />
              <Button
                variant="contained"
                onClick={handleAddProduct}
                sx={{ ml: "auto" }}
              >
                Сохранить
              </Button>
              <Button variant="outlined" onClick={() => setShowAddForm(false)}>
                Отмена
              </Button>
            </Box>
          </Paper>
        )}

        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
            boxShadow: "0 12px 40px rgba(17, 24, 39, 0.06)",
          }}
        >
          <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center" }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Все товары
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
              {sortedProducts.length}
            </Typography>
          </Box>
          <Divider />

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={allChecked}
                      indeterminate={someChecked}
                      onChange={(e) => handleToggleAll(e.target.checked)}
                      inputProps={{ "aria-label": "Выбрать все" }}
                    />
                  </TableCell>
                  <TableCell>Товар</TableCell>
                  <TableCell>Бренд</TableCell>
                  <TableCell>Артикул</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortField === "price"}
                      direction={sortField === "price" ? sortOrder : "asc"}
                      onClick={() => handleSort("price")}
                    >
                      Цена
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="center">Доступен</TableCell>
                  <TableCell align="right">
                    <TableSortLabel
                      active={sortField === "rating"}
                      direction={sortField === "rating" ? sortOrder : "asc"}
                      onClick={() => handleSort("rating")}
                    >
                      Рейтинг
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right" sx={{ width: 72 }} />
                </TableRow>
              </TableHead>
              <TableBody>
                {pagedProducts.map((product) => (
                  <TableRow key={product.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedIds.has(product.id)}
                        onChange={(e) =>
                          handleToggleOne(product.id, e.target.checked)
                        }
                        inputProps={{
                          "aria-label": `Выбрать ${product.title}`,
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.25,
                        }}
                      >
                        <Avatar
                          variant="rounded"
                          src={product.thumbnail || undefined}
                          alt={product.title}
                          sx={{ width: 32, height: 32, borderRadius: 2 }}
                        />
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            maxWidth: 320,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={product.title}
                        >
                          {product.title}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{product.brand || "-"}</TableCell>
                    <TableCell>{product.sku || "-"}</TableCell>
                    <TableCell>
                      {new Intl.NumberFormat("ru-RU", {
                        style: "currency",
                        currency: "RUB",
                        maximumFractionDigits: 0,
                      }).format(product.price)}
                    </TableCell>
                    <TableCell align="center">
                      <Switch
                        checked={availableIds.has(product.id)}
                        onChange={(e) =>
                          handleToggleAvailability(product.id, e.target.checked)
                        }
                        inputProps={{
                          "aria-label": `Доступность ${product.title}`,
                        }}
                      />
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color:
                          product.rating < 3 ? "error.main" : "text.primary",
                        fontWeight: product.rating < 3 ? 700 : 600,
                      }}
                    >
                      {product.rating.toFixed(1)}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Удалить">
                        <IconButton
                          onClick={() => handleDelete(product.id)}
                          aria-label={`Удалить ${product.title}`}
                          size="small"
                          sx={{ color: "text.secondary" }}
                        >
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {pagedProducts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} sx={{ py: 6 }}>
                      <Typography color="text.secondary">
                        Ничего не найдено
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Divider />
          <Box
            sx={{
              px: 2,
              py: 1.5,
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Pagination
              count={pageCount}
              page={page}
              onChange={(_, value) => setPage(value)}
              shape="rounded"
              size="small"
            />
          </Box>
        </Paper>

        {searchLoading && <AppLoader />}
      </Box>
    </Box>
  );
}
