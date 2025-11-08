import React, { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArrowLeft, Edit2, Save, X, Printer } from 'lucide-react';

function ViewTransactionStatement({ statementId, user, onBack }) {
    const [statement, setStatement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [editedItems, setEditedItems] = useState([]);
    const [editedDiscount, setEditedDiscount] = useState(0);
    const [editedDiscountType, setEditedDiscountType] = useState('amount');
    const [editedNotes, setEditedNotes] = useState('');

    useEffect(() => {
        fetchStatement();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [statementId]);

    const fetchStatement = async () => {
        try {
            setLoading(true);
            const docRef = doc(db, 'transactionStatements', statementId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = { id: docSnap.id, ...docSnap.data() };
                setStatement(data);
                // 치아 개수가 없는 경우 자동으로 파싱
                const itemsWithToothCount = (data.items || []).map(item => ({
                    ...item,
                    toothCount: item.toothCount || parseToothCount(item.toothInfo)
                }));
                setEditedItems(itemsWithToothCount);
                setEditedDiscount(data.totalDiscount || data.discount || 0);
                setEditedDiscountType(data.discountType || 'amount');
                setEditedNotes(data.notes || '');
            } else {
                alert('거래명세서를 찾을 수 없습니다.');
                onBack();
            }
        } catch (error) {
            console.error('거래명세서 조회 실패:', error);
            alert('거래명세서를 불러오는데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    // 치아 정보에서 치아 개수 파싱
    const parseToothCount = (toothInfo) => {
        if (!toothInfo) return 0;

        // #11, #21, #22 또는 11, 21, 22 형식에서 치아 번호 추출
        const matches = toothInfo.match(/\d{1,2}/g);
        if (!matches) return 0;

        // 중복 제거 후 개수 반환
        const uniqueTeeth = [...new Set(matches)];
        return uniqueTeeth.length;
    };

    const handlePriceChange = (index, value) => {
        const newItems = [...editedItems];
        const price = Number(value) || 0;
        newItems[index].price = price;
        setEditedItems(newItems);
    };

    const handleToothInfoChange = (index, value) => {
        const newItems = [...editedItems];
        newItems[index].toothInfo = value;
        // 치아 정보 변경 시 자동으로 치아 개수 계산
        newItems[index].toothCount = parseToothCount(value);
        setEditedItems(newItems);
    };

    const handleToothCountChange = (index, value) => {
        const newItems = [...editedItems];
        newItems[index].toothCount = Number(value) || 0;
        setEditedItems(newItems);
    };

    const calculateTotals = () => {
        const subtotal = editedItems.reduce((sum, item) => sum + (item.price || 0), 0);
        const totalTeeth = editedItems.reduce((sum, item) => sum + (item.toothCount || 0), 0);

        let discountAmount = 0;
        if (editedDiscountType === 'amount') {
            discountAmount = Number(editedDiscount) || 0;
        } else {
            discountAmount = Math.round(subtotal * (Number(editedDiscount) || 0) / 100);
        }

        const total = subtotal - discountAmount;

        return {
            subtotal,
            discountAmount,
            total,
            totalTeeth
        };
    };

    const handleSave = async () => {
        try {
            const totals = calculateTotals();

            await updateDoc(doc(db, 'transactionStatements', statementId), {
                items: editedItems,
                totalDiscount: Number(editedDiscount),
                discountType: editedDiscountType,
                subtotal: totals.subtotal,
                discountAmount: totals.discountAmount,
                totalAmount: totals.total,
                totalTeeth: totals.totalTeeth,
                notes: editedNotes,
                updatedAt: new Date(),
                status: 'confirmed'
            });

            alert('저장되었습니다.');
            setEditing(false);
            fetchStatement();
        } catch (error) {
            console.error('저장 실패:', error);
            alert('저장에 실패했습니다: ' + error.message);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return '-';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('ko-KR');
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('ko-KR', {
            style: 'currency',
            currency: 'KRW'
        }).format(amount || 0);
    };

    if (loading) {
        return (
            <div style={styles.loading}>
                <div style={styles.spinner}></div>
                <p>로딩 중...</p>
            </div>
        );
    }

    if (!statement) {
        return null;
    }

    const totals = calculateTotals();

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button onClick={onBack} style={styles.backButton}>
                    <ArrowLeft size={20} />
                    목록으로
                </button>
                <div style={styles.headerActions}>
                    {!editing ? (
                        <>
                            <button onClick={handlePrint} style={styles.printButton}>
                                <Printer size={18} />
                                인쇄
                            </button>
                            <button onClick={() => setEditing(true)} style={styles.editButton}>
                                <Edit2 size={18} />
                                수정
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setEditing(false)} style={styles.cancelButton}>
                                <X size={18} />
                                취소
                            </button>
                            <button onClick={handleSave} style={styles.saveButton}>
                                <Save size={18} />
                                저장
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div style={styles.statement}>
                <div style={styles.title}>
                    <h1>거 래 명 세 서</h1>
                </div>

                {/* 간단한 메모 형식 정보 */}
                <div style={styles.memoInfo}>
                    <span style={styles.memoText}>
                        작성일: {formatDate(statement.createdAt)} |
                        기간: {formatDate(statement.startDate)} ~ {formatDate(statement.endDate)} |
                        발신: {statement.fromUserName} → 수신: {statement.toUserName}
                    </span>
                </div>

                <div style={styles.itemsSection}>
                    <h3 style={styles.sectionTitle}>
                        거래 내역 ({editedItems.length}건 / 총 {totals.totalTeeth}개)
                    </h3>
                    <table style={styles.table}>
                        <thead>
                            <tr style={styles.tableHeader}>
                                <th style={{...styles.th, width: '50px'}}>No.</th>
                                <th style={{...styles.th, width: '75px'}}>작성일</th>
                                <th style={{...styles.th, width: '75px'}}>마감일</th>
                                <th style={{...styles.th, width: '90px'}}>환자명</th>
                                <th style={{...styles.th, width: 'auto', minWidth: '220px'}}>치아정보</th>
                                <th style={{...styles.th, width: '60px'}}>개수</th>
                                <th style={{...styles.th, width: '110px'}}>가격</th>
                                <th style={{...styles.th, width: '90px'}}>개당</th>
                            </tr>
                        </thead>
                        <tbody>
                            {editedItems.map((item, index) => {
                                const pricePerTooth = item.toothCount > 0
                                    ? Math.round(item.price / item.toothCount)
                                    : 0;

                                return (
                                    <tr key={index} style={styles.tableRow}>
                                        <td style={styles.td}>{index + 1}</td>
                                        <td style={styles.td}>
                                            {item.createdAt ?
                                                formatDate(item.createdAt) : '-'}
                                        </td>
                                        <td style={styles.td}>
                                            {item.dueDate ?
                                                formatDate(item.dueDate) : '-'}
                                        </td>
                                        <td style={styles.td}>
                                            {item.patientName || '-'}
                                            {item.isRemake && (
                                                <span style={styles.remakeBadge}>리메이크</span>
                                            )}
                                        </td>
                                        <td style={styles.td}>
                                            {editing ? (
                                                <input
                                                    type="text"
                                                    value={item.toothInfo || ''}
                                                    onChange={(e) => handleToothInfoChange(index, e.target.value)}
                                                    style={styles.inputLarge}
                                                    placeholder="#11,21 크라운 지르코니아"
                                                />
                                            ) : (
                                                <span style={styles.toothInfoText}>
                                                    {item.toothInfo || '-'}
                                                </span>
                                            )}
                                        </td>
                                        <td style={styles.tdCenter}>
                                            {editing ? (
                                                <input
                                                    type="number"
                                                    value={item.toothCount || 0}
                                                    onChange={(e) => handleToothCountChange(index, e.target.value)}
                                                    style={styles.inputSmall}
                                                    placeholder="0"
                                                />
                                            ) : (
                                                <span style={styles.toothCountBadge}>
                                                    {item.toothCount || 0}개
                                                </span>
                                            )}
                                        </td>
                                        <td style={styles.tdAmount}>
                                            {editing ? (
                                                <input
                                                    type="number"
                                                    value={item.price || 0}
                                                    onChange={(e) => handlePriceChange(index, e.target.value)}
                                                    style={styles.inputMedium}
                                                    placeholder="금액"
                                                />
                                            ) : (
                                                formatCurrency(item.price)
                                            )}
                                        </td>
                                        <td style={styles.tdPerTooth}>
                                            {pricePerTooth > 0 ? formatCurrency(pricePerTooth) : '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div style={styles.totalSection}>
                    <div style={styles.totalRow}>
                        <span style={styles.totalLabel}>소계</span>
                        <span style={styles.totalValue}>{formatCurrency(totals.subtotal)}</span>
                    </div>

                    {/* 할인 - 수정 모드이거나 할인이 있을 때만 표시 */}
                    {(editing || totals.discountAmount > 0) && (
                        <div style={styles.discountRow}>
                            <span style={styles.totalLabel}>할인</span>
                            {editing ? (
                                <div style={styles.discountInput}>
                                    <input
                                        type="number"
                                        value={editedDiscount}
                                        onChange={(e) => setEditedDiscount(e.target.value)}
                                        style={styles.inputMedium}
                                        placeholder="할인"
                                    />
                                    <select
                                        value={editedDiscountType}
                                        onChange={(e) => setEditedDiscountType(e.target.value)}
                                        style={styles.selectSmall}
                                    >
                                        <option value="amount">원</option>
                                        <option value="percent">%</option>
                                    </select>
                                </div>
                            ) : (
                                <span style={styles.discountValue}>
                                    - {formatCurrency(totals.discountAmount)}
                                </span>
                            )}
                        </div>
                    )}

                    <div style={styles.totalRowFinal}>
                        <div>
                            <div style={styles.totalLabelFinal}>총 금액</div>
                            <div style={styles.totalTeethInfo}>총 {totals.totalTeeth}개</div>
                        </div>
                        <div style={styles.totalValueWrapper}>
                            <div style={styles.totalValueFinal}>{formatCurrency(totals.total)}</div>
                            {totals.totalTeeth > 0 && (
                                <div style={styles.avgPerTooth}>
                                    개당 평균: {formatCurrency(Math.round(totals.total / totals.totalTeeth))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div style={styles.notesSection}>
                    <h3 style={styles.sectionTitle}>메모/특이사항</h3>
                    {editing ? (
                        <textarea
                            value={editedNotes}
                            onChange={(e) => setEditedNotes(e.target.value)}
                            style={styles.textarea}
                            placeholder="메모나 특이사항을 입력하세요"
                        />
                    ) : (
                        <div style={styles.notesText}>
                            {statement.notes || '없음'}
                        </div>
                    )}
                </div>

                <div style={styles.footer}>
                    <p>본 거래명세서는 전자문서로 생성되었습니다.</p>
                    <p>생성일시: {formatDate(statement.createdAt)}</p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '20px',
    },
    loading: {
        textAlign: 'center',
        padding: '80px 20px',
        color: '#64748b',
    },
    spinner: {
        width: '50px',
        height: '50px',
        margin: '0 auto 20px',
        border: '3px solid #e2e8f0',
        borderTop: '3px solid #6366f1',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
    },
    backButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#f1f5f9',
        color: '#64748b',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    headerActions: {
        display: 'flex',
        gap: '12px',
    },
    printButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#f1f5f9',
        color: '#64748b',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    editButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#6366f1',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    saveButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#059669',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    cancelButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        backgroundColor: '#f1f5f9',
        color: '#64748b',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    statement: {
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '40px',
        border: '1px solid #e2e8f0',
    },
    title: {
        textAlign: 'center',
        paddingBottom: '24px',
        borderBottom: '2px solid #0f172a',
        marginBottom: '16px',
    },
    memoInfo: {
        padding: '12px 16px',
        backgroundColor: '#f8fafc',
        borderRadius: '6px',
        marginBottom: '24px',
        borderLeft: '3px solid #6366f1',
    },
    memoText: {
        fontSize: '13px',
        color: '#64748b',
        lineHeight: '1.6',
    },
    itemsSection: {
        marginBottom: '32px',
    },
    sectionTitle: {
        margin: '0 0 16px 0',
        fontSize: '16px',
        fontWeight: '700',
        color: '#0f172a',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: '16px',
    },
    tableHeader: {
        backgroundColor: '#f8fafc',
    },
    th: {
        padding: '12px 8px',
        textAlign: 'left',
        fontSize: '12px',
        fontWeight: '700',
        color: '#64748b',
        borderBottom: '2px solid #e2e8f0',
    },
    tableRow: {
        borderBottom: '1px solid #f1f5f9',
    },
    td: {
        padding: '12px 8px',
        fontSize: '14px',
        color: '#0f172a',
    },
    tdCenter: {
        padding: '12px 8px',
        fontSize: '14px',
        color: '#0f172a',
        textAlign: 'center',
    },
    tdAmount: {
        padding: '12px 8px',
        fontSize: '14px',
        color: '#0f172a',
        fontWeight: '600',
        textAlign: 'right',
    },
    tdPerTooth: {
        padding: '12px 8px',
        fontSize: '13px',
        color: '#64748b',
        textAlign: 'right',
    },
    remakeBadge: {
        display: 'block',
        marginTop: '4px',
        padding: '2px 6px',
        backgroundColor: '#fee2e2',
        color: '#dc2626',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: '700',
        width: 'fit-content',
    },
    toothCountBadge: {
        display: 'inline-block',
        padding: '4px 10px',
        backgroundColor: '#dbeafe',
        color: '#1d4ed8',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: '700',
    },
    toothInfoText: {
        fontSize: '14px',
        color: '#0f172a',
        lineHeight: '1.5',
    },
    inputSmall: {
        width: '60px',
        padding: '6px 8px',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
        fontSize: '14px',
        boxSizing: 'border-box',
    },
    inputMedium: {
        width: '120px',
        padding: '6px 8px',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
        fontSize: '14px',
        boxSizing: 'border-box',
    },
    inputLarge: {
        width: '100%',
        padding: '6px 8px',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
        fontSize: '14px',
        boxSizing: 'border-box',
    },
    totalSection: {
        padding: '24px',
        backgroundColor: '#f8fafc',
        borderRadius: '12px',
        marginBottom: '32px',
    },
    totalRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 0',
        fontSize: '16px',
    },
    discountRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 0',
        fontSize: '16px',
        borderTop: '1px solid #e2e8f0',
        borderBottom: '1px solid #e2e8f0',
    },
    totalLabel: {
        color: '#64748b',
        fontWeight: '600',
    },
    totalValue: {
        color: '#0f172a',
        fontWeight: '600',
    },
    discountValue: {
        color: '#dc2626',
        fontWeight: '700',
    },
    discountInput: {
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
    },
    selectSmall: {
        padding: '6px 8px',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
        fontSize: '14px',
        boxSizing: 'border-box',
    },
    totalRowFinal: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        padding: '20px 0 0 0',
        borderTop: '2px solid #e2e8f0',
        marginTop: '12px',
    },
    totalLabelFinal: {
        fontSize: '20px',
        color: '#0f172a',
        fontWeight: '700',
    },
    totalTeethInfo: {
        fontSize: '14px',
        color: '#64748b',
        marginTop: '4px',
    },
    totalValueWrapper: {
        textAlign: 'right',
    },
    totalValueFinal: {
        fontSize: '28px',
        color: '#6366f1',
        fontWeight: '700',
    },
    avgPerTooth: {
        fontSize: '13px',
        color: '#64748b',
        marginTop: '6px',
    },
    notesSection: {
        marginBottom: '32px',
    },
    notesText: {
        padding: '16px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        fontSize: '14px',
        color: '#0f172a',
        whiteSpace: 'pre-wrap',
        minHeight: '100px',
    },
    textarea: {
        width: '100%',
        padding: '16px',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        fontSize: '14px',
        minHeight: '100px',
        resize: 'vertical',
        fontFamily: 'inherit',
        boxSizing: 'border-box',
    },
    footer: {
        paddingTop: '24px',
        borderTop: '1px solid #e2e8f0',
        textAlign: 'center',
        fontSize: '12px',
        color: '#94a3b8',
    },
};

export default ViewTransactionStatement;
