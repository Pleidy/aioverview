import { View, Text, ScrollView } from "@tarojs/components";
import { useState, useEffect, useCallback } from "react";
import Taro from "@tarojs/taro";
import ModelCard from "../../components/ModelCard";
import SearchBar from "../../components/SearchBar";
import CategoryTabs from "../../components/CategoryTabs";
import ComparisonBar from "../../components/ComparisonBar";
import EmptyState from "../../components/EmptyState";
import { getModels, getPlatforms, type ModelSummary, type ModelsResponse } from "../../services/api";
import "./index.scss";

export default function Index() {
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page), pageSize: "10" };
      if (category !== "all") params.category = category;
      if (search) params.search = search;

      const res = await getModels(params);
      if (page === 1) {
        setModels(res.data);
      } else {
        setModels((prev) => [...prev, ...res.data]);
      }
      setTotalPages(res.totalPages);
    } catch {
      Taro.showToast({ title: "Failed to load", icon: "none" });
    } finally {
      setLoading(false);
    }
  }, [category, search, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleSearch(query: string) {
    setSearch(query);
    setPage(1);
  }

  function handleCategoryChange(val: string) {
    setCategory(val);
    setPage(1);
  }

  function handleCompare() {
    if (compareIds.length >= 2) {
      Taro.navigateTo({ url: `/pages/compare/index?ids=${compareIds.join(",")}` });
    }
  }

  return (
    <View className="container">
      <SearchBar onSearch={handleSearch} />
      <CategoryTabs value={category} onChange={handleCategoryChange} />

      {loading && models.length === 0 ? (
        <View className="loading">Loading...</View>
      ) : models.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView
          scrollY
          className="model-list"
          onScrollToLower={() => {
            if (page < totalPages) setPage((p) => p + 1);
          }}
          lowerThreshold={100}
        >
          {models.map((model) => (
            <ModelCard key={model.id} {...model} />
          ))}
          {page < totalPages && <View className="loading-more">Loading more...</View>}
        </ScrollView>
      )}

      <ComparisonBar
        count={compareIds.length}
        maxCount={5}
        onCompare={handleCompare}
        onClear={() => setCompareIds([])}
      />
    </View>
  );
}
